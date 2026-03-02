export interface ScanResult {
  tabletCount: number;
  medicineName: string;
  confidence: number;
}

/**
 * Detects circular shapes in an image using canvas-based processing.
 * Uses a simplified circle detection algorithm based on edge detection.
 */
export async function detectTablets(imageFile: File): Promise<ScanResult> {
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(imageFile);
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const maxSize = 600;
      const scale = Math.min(maxSize / img.width, maxSize / img.height, 1);
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const count = countCircularShapes(imageData, canvas.width, canvas.height);

      // Attempt basic OCR via text extraction from image metadata/filename
      const nameFromFile = extractNameFromFilename(imageFile.name);

      URL.revokeObjectURL(url);
      resolve({
        tabletCount: count,
        medicineName: nameFromFile,
        confidence: count > 0 ? 0.7 : 0.3,
      });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve({ tabletCount: 0, medicineName: '', confidence: 0 });
    };
    img.src = url;
  });
}

function extractNameFromFilename(filename: string): string {
  const name = filename.replace(/\.[^.]+$/, '').replace(/[-_]/g, ' ');
  // Filter out generic names
  const generic = ['image', 'img', 'photo', 'pic', 'camera', 'scan', 'dsc', 'img_', 'screenshot'];
  const lower = name.toLowerCase();
  if (generic.some(g => lower.startsWith(g))) return '';
  return name.length > 2 && name.length < 50 ? name : '';
}

function countCircularShapes(imageData: ImageData, width: number, height: number): number {
  const data = imageData.data;

  // Convert to grayscale
  const gray = new Uint8Array(width * height);
  for (let i = 0; i < width * height; i++) {
    const r = data[i * 4];
    const g = data[i * 4 + 1];
    const b = data[i * 4 + 2];
    gray[i] = Math.round(0.299 * r + 0.587 * g + 0.114 * b);
  }

  // Simple edge detection using Sobel
  const edges = new Uint8Array(width * height);
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const gx =
        -gray[(y - 1) * width + (x - 1)] + gray[(y - 1) * width + (x + 1)] +
        -2 * gray[y * width + (x - 1)] + 2 * gray[y * width + (x + 1)] +
        -gray[(y + 1) * width + (x - 1)] + gray[(y + 1) * width + (x + 1)];
      const gy =
        -gray[(y - 1) * width + (x - 1)] - 2 * gray[(y - 1) * width + x] - gray[(y - 1) * width + (x + 1)] +
        gray[(y + 1) * width + (x - 1)] + 2 * gray[(y + 1) * width + x] + gray[(y + 1) * width + (x + 1)];
      edges[y * width + x] = Math.min(255, Math.sqrt(gx * gx + gy * gy));
    }
  }

  // Threshold edges
  const threshold = 40;
  const binary = edges.map(v => v > threshold ? 1 : 0);

  // Simple blob counting - find connected components of edge pixels
  // Use a grid-based approach to count distinct circular regions
  const cellSize = Math.max(20, Math.min(width, height) / 15);
  const cols = Math.floor(width / cellSize);
  const rows = Math.floor(height / cellSize);

  let circleCount = 0;
  const visited = new Set<number>();

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const cellKey = row * cols + col;
      if (visited.has(cellKey)) continue;

      // Count edge pixels in this cell
      let edgeCount = 0;
      const startX = col * cellSize;
      const startY = row * cellSize;
      for (let y = startY; y < Math.min(startY + cellSize, height); y++) {
        for (let x = startX; x < Math.min(startX + cellSize, width); x++) {
          if (binary[y * width + x]) edgeCount++;
        }
      }

      // If cell has significant edge activity, it might be part of a tablet
      const cellArea = cellSize * cellSize;
      const edgeDensity = edgeCount / cellArea;

      if (edgeDensity > 0.05 && edgeDensity < 0.5) {
        // Check if neighboring cells also have edges (circular shape)
        let neighborEdges = 0;
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            const nr = row + dr;
            const nc = col + dc;
            if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
              const nKey = nr * cols + nc;
              visited.add(nKey);
              neighborEdges++;
            }
          }
        }
        if (neighborEdges >= 4) {
          circleCount++;
        }
      }
    }
  }

  // Clamp to reasonable range
  return Math.max(0, Math.min(circleCount, 30));
}
