import Array "mo:core/Array";
import Map "mo:core/Map";
import Iter "mo:core/Iter";
import Nat "mo:core/Nat";
import Order "mo:core/Order";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Storage "blob-storage/Storage";
import Text "mo:core/Text";
import Time "mo:core/Time";
import Migration "migration";

import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";
import MixinStorage "blob-storage/Mixin";

(with migration = Migration.run)
actor {
  // Types
  public type Currency = {
    #usd;
    #eur;
    #gbp;
    #other : Text;
  };

  public type Product = {
    id : Nat;
    title : Text;
    description : Text;
    price : Nat;
    currency : Currency;
    active : Bool;
    imageBlobs : [Storage.ExternalBlob];
    images : [Text];
    audio : ?Storage.ExternalBlob;
    categories : [Text];
  };

  module Product {
    public func compare(product1 : Product, product2 : Product) : Order.Order {
      Nat.compare(product1.id, product2.id);
    };
  };

  public type CartItem = {
    productId : Nat;
    quantity : Nat;
  };

  public type OrderStatus = {
    #pending;
    #completed;
    #cancelled;
    #paid;
  };

  public type Order = {
    id : Nat;
    user : Principal;
    items : [CartItem];
    total : Nat;
    currency : Currency;
    status : OrderStatus;
    timestamp : Time.Time;
  };

  module OrderT {
    public func compare(order1 : Order, order2 : Order) : Order.Order {
      Nat.compare(order1.id, order2.id);
    };
  };

  public type Store = {
    id : Nat;
    metadata : StoreMetadata;
    storeAddress : Text;
    paymentAddress : Text;
    products : [Product];
    orders : [Order];
  };

  module Store {
    public func compare(store1 : Store, store2 : Store) : Order.Order {
      Nat.compare(store1.id, store2.id);
    };
  };

  public type StoreMetadata = {
    name : Text;
    description : Text;
    logoUrl : Text;
    contactInfo : Text;
    paymentInfo : Text;
  };

  public type UserProfile = {
    name : Text;
    email : Text;
    shippingAddress : Text;
  };

  let stores = Map.empty<Nat, Store>();
  let products = Map.empty<Nat, Product>();
  let orders = Map.empty<Nat, Order>();
  let userProfiles = Map.empty<Principal, UserProfile>();
  var nextProductId = 0;
  var nextOrderId = 0;
  var nextStoreId = 0;

  // Authorization system state and mixin
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // File Storage Handler
  include MixinStorage();

  // User Profile Management
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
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

  // Store Management
  public shared ({ caller }) func createStore(metadata : StoreMetadata, storeAddress : Text, paymentAddress : Text) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can create stores");
    };
    let storeId = nextStoreId;
    nextStoreId += 1;
    let store : Store = {
      id = storeId;
      metadata;
      storeAddress;
      paymentAddress;
      products = [];
      orders = [];
    };
    stores.add(storeId, store);
    storeId;
  };

  public shared ({ caller }) func updateStoreMetadata(storeId : Nat, metadata : StoreMetadata) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update store metadata");
    };
    let store = switch (stores.get(storeId)) {
      case (null) { Runtime.trap("Store not found") };
      case (?store) { store };
    };
    let updatedStore = {
      store with
      metadata;
    };
    stores.add(storeId, updatedStore);
  };

  // Product Management
  public shared ({ caller }) func createProduct(product : Product) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can create products");
    };
    let productId = nextProductId;
    nextProductId += 1;
    let newProduct = {
      product with
      id = productId;
      active = true;
    };
    products.add(productId, newProduct);
    productId;
  };

  public shared ({ caller }) func updateProduct(productId : Nat, product : Product) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update products");
    };
    switch (products.get(productId)) {
      case (null) { Runtime.trap("Product not found") };
      case (?_) {
        products.add(productId, { product with id = productId });
      };
    };
  };

  public shared ({ caller }) func archiveProduct(productId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can archive products");
    };
    switch (products.get(productId)) {
      case (null) { Runtime.trap("Product not found") };
      case (?product) {
        products.add(productId, { product with active = false });
      };
    };
  };

  public query func getProducts() : async [Product] {
    // No authorization needed for fetching all products
    products.values().toArray();
  };

  // Cart and Checkout
  public shared ({ caller }) func placeOrder(items : [CartItem], total : Nat, currency : Currency) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can place orders");
    };
    let orderId = nextOrderId;
    nextOrderId += 1;
    let order : Order = {
      id = orderId;
      user = caller;
      items;
      total;
      currency;
      status = #pending;
      timestamp = Time.now();
    };
    orders.add(orderId, order);
    orderId;
  };

  public shared ({ caller }) func updateOrderStatus(orderId : Nat, status : OrderStatus) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update order status");
    };
    let order = switch (orders.get(orderId)) {
      case (null) { Runtime.trap("Order not found") };
      case (?order) { order };
    };
    orders.add(orderId, { order with status });
  };

  public query ({ caller }) func getOrderHistory() : async [Order] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view order history");
    };
    orders.values().toArray().filter(func(order) { order.user == caller });
  };

  public query ({ caller }) func getAllOrders() : async [Order] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view all orders");
    };
    orders.values().toArray();
  };
};
