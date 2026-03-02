import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export interface DoseLog {
    status: DoseStatus;
    logId: string;
    doseTime: Time;
    medicineId: string;
}
export type Time = bigint;
export interface TabletCount {
    fractionalPart?: Fraction;
    wholeTablets: bigint;
}
export interface Medicine {
    id: string;
    dosesPerDay: bigint;
    name: string;
    calculatedEndDate: Time;
    doseFraction: Fraction;
    photo?: ExternalBlob;
    reminders: Array<Time>;
    startDate: Time;
    totalTablets: TabletCount;
}
export interface Fraction {
    numerator: bigint;
    denominator: bigint;
}
export interface UserProfile {
    name: string;
    emergencyContact: string;
    email: string;
}
export enum DoseStatus {
    taken = "taken",
    missed = "missed"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getDoseLog(logId: string): Promise<DoseLog>;
    getMedicine(id: string): Promise<Medicine>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    saveDoseLog(doseLog: DoseLog): Promise<void>;
    saveMedicine(medicine: Medicine): Promise<void>;
}
