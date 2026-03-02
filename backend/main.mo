import Principal "mo:core/Principal";
import Text "mo:core/Text";
import Time "mo:core/Time";
import Int "mo:core/Int";
import Order "mo:core/Order";
import Array "mo:core/Array";
import List "mo:core/List";
import Blob "mo:core/Blob";
import Nat64 "mo:core/Nat64";
import Iter "mo:core/Iter";
import Map "mo:core/Map";
import Runtime "mo:core/Runtime";
import VarArray "mo:core/VarArray";
import MixinAuthorization "authorization/MixinAuthorization";
import MixinStorage "blob-storage/Mixin";
import Storage "blob-storage/Storage";
import AccessControl "authorization/access-control";

actor {
  type Fraction = {
    numerator : Nat;
    denominator : Nat;
  };

  type TabletCount = {
    wholeTablets : Nat;
    fractionalPart : ?Fraction;
  };

  public type Medicine = {
    id : Text;
    name : Text;
    photo : ?Storage.ExternalBlob;
    totalTablets : TabletCount;
    doseFraction : Fraction;
    dosesPerDay : Nat;
    reminders : [Time.Time];
    startDate : Time.Time;
    calculatedEndDate : Time.Time;
  };

  public type DoseLog = {
    logId : Text;
    medicineId : Text;
    doseTime : Time.Time;
    status : DoseStatus;
  };

  public type DoseStatus = {
    #taken;
    #missed;
  };

  public type UserProfile = {
    name : Text;
    email : Text;
    emergencyContact : Text;
  };

  type DoseEntry = {
    id : Text;
    time : ?Time.Time;
    status : DoseStatus;
  };

  let accessControlState = AccessControl.initState();

  let userProfiles = Map.empty<Principal, UserProfile>();

  // Maps medicine id to owner principal for ownership checks
  let medicineOwners = Map.empty<Text, Principal>();

  let medicines = Map.empty<Text, Medicine>();
  let doseLogs = Map.empty<Text, DoseLog>();

  let medicineHistory = List.empty<Medicine>();
  let doseLogHistory = List.empty<DoseLog>();

  let medicalFiles = Map.empty<Text, Storage.ExternalBlob>();

  let fractionalTablets = Map.empty<Nat, Fraction>();
  let remainingFractions = Map.empty<Nat, Fraction>();
  let doseCountTracker = Map.empty<Text, [Time.Time]>();
  let dosesPerTablet = Map.empty<Nat, [Fraction]>();

  let doseEntries = Map.empty<Text, DoseEntry>();
  let tabletsRemaining = Map.empty<Text, TabletCount>();

  let dosesTakenPerDay = Map.empty<Text, Nat>();
  let dosesMissedPerDay = Map.empty<Text, Nat>();
  let dailyDoseHistory = Map.empty<Text, [Bool]>();
  let doseReminders = Map.empty<Text, Time.Time>();
  let doseHistory = Map.empty<Text, [DoseStatus]>();
  let dailyDoseTimes = Map.empty<Text, [Time.Time]>();
  let doseStreaks = Map.empty<Text, Nat>();
  let totalDoseCounts = Map.empty<Text, Nat>();
  let medicineReminders = Map.empty<Text, [Time.Time]>();
  let fragmentTracker = Map.empty<Text, Fraction>();

  let medicineBalances = List.empty<(Text, TabletCount)>();

  include MixinAuthorization(accessControlState);
  include MixinStorage();

  module Fraction {
    public func compare(fraction1 : Fraction, fraction2 : Fraction) : Order.Order {
      if (fraction1.numerator == fraction2.numerator and fraction1.denominator == fraction2.denominator) {
        #equal;
      } else if (fraction1.numerator * fraction2.denominator < fraction2.numerator * fraction1.denominator) {
        #less;
      } else {
        #greater;
      };
    };
  };

  module TabletCount {
    public func compare(tablet1 : TabletCount, tablet2 : TabletCount) : Order.Order {
      let wholeCompare = Int.compare(tablet1.wholeTablets, tablet2.wholeTablets);
      switch (wholeCompare) {
        case (#less) { #less };
        case (#greater) { #greater };
        case (#equal) {
          let fraction1 = tablet1.fractionalPart;
          let fraction2 = tablet2.fractionalPart;
          switch (fraction1, fraction2) {
            case (?f1, ?f2) { Fraction.compare(f1, f2) };
            case (?_, null) { #greater };
            case (null, ?_) { #less };
            case (null, null) { #equal };
          };
        };
      };
    };
  };

  func addMedicine(medicine : Medicine) {
    medicines.add(medicine.id, medicine);
  };

  func addDoseLog(doseLog : DoseLog) {
    doseLogs.add(doseLog.logId, doseLog);
  };

  func addMedicalFile(fileId : Text, file : Storage.ExternalBlob) {
    medicalFiles.add(fileId, file);
  };

  func addFractionalTablets(wholeTab : Nat, fraction : Fraction) {
    fractionalTablets.add(wholeTab, fraction);
  };

  func addRemainingFraction(wholeTab : Nat, fraction : Fraction) {
    remainingFractions.add(wholeTab, fraction);
  };

  // ── Profile management ──────────────────────────────────────────────────────

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can get their profile");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // ── Medicine management ─────────────────────────────────────────────────────

  public shared ({ caller }) func saveMedicine(medicine : Medicine) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save medicines");
    };
    let id = medicine.id;
    if (id == "") {
      Runtime.trap("Id cannot be empty for medicine");
    };
    // If medicine already exists, verify ownership
    switch (medicineOwners.get(id)) {
      case (?owner) {
        if (owner != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: You do not own this medicine");
        };
      };
      case (null) {
        // New medicine: record ownership
        medicineOwners.add(id, caller);
      };
    };
    addMedicine(medicine);
  };

  public query ({ caller }) func getMedicine(id : Text) : async Medicine {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can get medicines");
    };
    if (id == "") {
      Runtime.trap("Id cannot be empty for medicine");
    };
    switch (medicines.get(id)) {
      case (?medicine) {
        // Verify ownership unless admin
        switch (medicineOwners.get(id)) {
          case (?owner) {
            if (owner != caller and not AccessControl.isAdmin(accessControlState, caller)) {
              Runtime.trap("Unauthorized: You do not own this medicine");
            };
          };
          case (null) {};
        };
        medicine;
      };
      case (null) { Runtime.trap("Medicine does not exist") };
    };
  };

  // ── Dose log management ─────────────────────────────────────────────────────

  public shared ({ caller }) func saveDoseLog(doseLog : DoseLog) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can log doses");
    };
    if (doseLog.logId == "") {
      Runtime.trap("Log id cannot be empty");
    };
    // Verify the medicine being logged belongs to the caller
    switch (medicineOwners.get(doseLog.medicineId)) {
      case (?owner) {
        if (owner != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: You do not own the medicine for this dose log");
        };
      };
      case (null) {
        Runtime.trap("Medicine does not exist for this dose log");
      };
    };
    addDoseLog(doseLog);
  };

  public query ({ caller }) func getDoseLog(logId : Text) : async DoseLog {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can get dose logs");
    };
    if (logId == "") {
      Runtime.trap("Log id cannot be empty");
    };
    switch (doseLogs.get(logId)) {
      case (?doseLog) {
        // Verify ownership via the associated medicine
        switch (medicineOwners.get(doseLog.medicineId)) {
          case (?owner) {
            if (owner != caller and not AccessControl.isAdmin(accessControlState, caller)) {
              Runtime.trap("Unauthorized: You do not own this dose log");
            };
          };
          case (null) {};
        };
        doseLog;
      };
      case (null) { Runtime.trap("Dose log does not exist") };
    };
  };
};
