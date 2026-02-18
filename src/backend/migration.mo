import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Storage "blob-storage/Storage";

module {
  type OldProduct = {
    id : Nat;
    title : Text;
    description : Text;
    price : Nat;
    currency : {
      #usd;
      #eur;
      #gbp;
      #other : Text;
    };
    images : [Text];
    categories : [Text];
    active : Bool;
  };

  public type OldStore = {
    id : Nat;
    metadata : {
      name : Text;
      description : Text;
      logoUrl : Text;
      contactInfo : Text;
      paymentInfo : Text;
    };
    storeAddress : Text;
    paymentAddress : Text;
    products : [OldProduct];
    orders : [OldOrder];
  };

  type OldOrder = {
    id : Nat;
    user : Principal;
    items : [CartItem];
    total : Nat;
    currency : {
      #usd;
      #eur;
      #gbp;
      #other : Text;
    };
    status : {
      #pending;
      #completed;
      #cancelled;
      #paid;
    };
    timestamp : Int;
  };

  type CartItem = {
    productId : Nat;
    quantity : Nat;
  };

  public type OldActor = {
    products : Map.Map<Nat, OldProduct>;
    stores : Map.Map<Nat, OldStore>;
    nextProductId : Nat;
  };

  type NewProduct = {
    id : Nat;
    title : Text;
    description : Text;
    price : Nat;
    currency : {
      #usd;
      #eur;
      #gbp;
      #other : Text;
    };
    active : Bool;
    imageBlobs : [Storage.ExternalBlob];
    images : [Text];
    audio : ?Storage.ExternalBlob;
    categories : [Text];
  };

  type NewStore = {
    id : Nat;
    metadata : {
      name : Text;
      description : Text;
      logoUrl : Text;
      contactInfo : Text;
      paymentInfo : Text;
    };
    storeAddress : Text;
    paymentAddress : Text;
    products : [NewProduct];
    orders : [OldOrder];
  };

  public type NewActor = {
    products : Map.Map<Nat, NewProduct>;
    stores : Map.Map<Nat, NewStore>;
    nextProductId : Nat;
  };

  func convertProduct(product : OldProduct) : NewProduct {
    {
      id = product.id;
      title = product.title;
      description = product.description;
      price = product.price;
      currency = product.currency;
      categories = product.categories;
      active = product.active;
      imageBlobs = [];
      images = product.images;
      audio = null;
    };
  };

  func convertStore(store : OldStore) : NewStore {
    {
      store with
      products = store.products.map(convertProduct);
    };
  };

  public func run(old : OldActor) : NewActor {
    let newProducts = old.products.map<Nat, OldProduct, NewProduct>(
      func(_id, oldProduct) { convertProduct(oldProduct) }
    );
    let newStores = old.stores.map<Nat, OldStore, NewStore>(
      func(_id, oldStore) { convertStore(oldStore) }
    );
    { old with products = newProducts; stores = newStores };
  };
};
