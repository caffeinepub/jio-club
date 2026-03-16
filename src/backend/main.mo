import Array "mo:core/Array";
import Iter "mo:core/Iter";
import List "mo:core/List";
import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Order "mo:core/Order";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";

actor {
  module Bet {
    public func compare(b1 : Bet, b2 : Bet) : Order.Order {
      Nat.compare(b1.round, b2.round);
    };
  };

  type ColorBet = {
    color : Text;
    amount : Nat;
  };

  type SizeBet = {
    size : Text;
    amount : Nat;
  };

  type Bet = {
    round : Nat;
    colorBets : [ColorBet];
    sizeBets : [SizeBet];
    result : Nat; // 0-9
    winnings : Nat;
    amount : Nat;
  };

  type User = {
    balance : Nat;
    totalWinnings : Nat;
    betHistory : List.List<Bet>;
  };

  module User {
    public func compare(u1 : (Principal, User), u2 : (Principal, User)) : Order.Order {
      Nat.compare(u2.1.totalWinnings, u1.1.totalWinnings);
    };
  };

  let usersMap = Map.empty<Principal, User>();
  var roundNumber = 0;
  var currentResult : ?Nat = null;
  var bettingOpen : Bool = true;

  let roundHistory = List.empty<(Nat, Nat)>(); // (round, result)

  public shared ({ caller }) func placeBet(colorCents : Nat, sizeCents : Nat, amount : Nat) : async () {
    if (not bettingOpen) {
      Runtime.trap("Betting is closed");
    };

    switch (usersMap.get(caller)) {
      case (null) { Runtime.trap("User not found") };
      case (?user) {
        if (user.balance < amount) {
          Runtime.trap("Insufficient balance");
        };

        let newUser = {
          balance = user.balance - amount;
          totalWinnings = user.totalWinnings;
          betHistory = user.betHistory;
        };

        usersMap.add(caller, newUser);
      };
    };
  };

  public shared ({ caller }) func revealResult(result : Nat) : async () {
    if (result >= 10) {
      Runtime.trap("Invalid result");
    };
    currentResult := ?result;
    bettingOpen := false;

    switch (currentResult) {
      case (?result) {
        let historyEntry = (roundNumber, result);
        roundHistory.add(historyEntry);

        // Keep only last 100 rounds
        let historyArray = roundHistory.toArray();
        if (historyArray.size() > 100) {
          let newHistoryArray = historyArray.sliceToArray(1, historyArray.size());
          roundHistory.clear();
          for (entry in newHistoryArray.values()) {
            roundHistory.add(entry);
          };
        };
      };
      case (null) {};
    };
  };

  public shared ({ caller }) func startNewRound() : async () {
    if (bettingOpen) {
      Runtime.trap("Current round is still open");
    };
    roundNumber += 1;
    bettingOpen := true;
    currentResult := null;
  };

  public query ({ caller }) func getBalance() : async Nat {
    switch (usersMap.get(caller)) {
      case (null) { Runtime.trap("User not found") };
      case (?user) { user.balance };
    };
  };

  public query ({ caller }) func getRoundHistory() : async [(Nat, Nat)] {
    roundHistory.toArray();
  };

  public query ({ caller }) func getRoundInfo() : async {
    round : Nat;
    timeRemaining : Nat;
    bettingOpen : Bool;
  } {
    {
      round = roundNumber;
      timeRemaining = if (bettingOpen) { 60 } else { 0 };
      bettingOpen;
    };
  };

  public query ({ caller }) func isRegistered() : async Bool {
    usersMap.containsKey(caller);
  };

  public shared ({ caller }) func register() : async () {
    if (usersMap.containsKey(caller)) { Runtime.trap("This user is already registered.") };
    usersMap.add(
      caller,
      {
        balance = 1000;
        totalWinnings = 0;
        betHistory = List.empty<Bet>();
      },
    );
  };

  public query ({ caller }) func getLeaderboard() : async [(Principal, Nat)] {
    let usersArray = usersMap.toArray();
    usersArray.sort().map(
      func((k, v)) { (k, v.totalWinnings) }
    ).sliceToArray(0, Nat.min(10, usersMap.size()));
  };

  public query ({ caller }) func getBetHistory(user : Principal) : async [Bet] {
    switch (usersMap.get(user)) {
      case (null) { Runtime.trap("User does not exist") };
      case (?user) { user.betHistory.toArray().sort() };
    };
  };
};
