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
export interface Product {
    id: bigint;
    categories: Array<string>;
    title: string;
    active: boolean;
    audio?: ExternalBlob;
    description: string;
    currency: Currency;
    imageBlobs: Array<ExternalBlob>;
    price: bigint;
    images: Array<string>;
}
export type Time = bigint;
export type Currency = {
    __kind__: "eur";
    eur: null;
} | {
    __kind__: "gbp";
    gbp: null;
} | {
    __kind__: "usd";
    usd: null;
} | {
    __kind__: "other";
    other: string;
};
export interface CartItem {
    productId: bigint;
    quantity: bigint;
}
export interface Order {
    id: bigint;
    status: OrderStatus;
    total: bigint;
    user: Principal;
    currency: Currency;
    timestamp: Time;
    items: Array<CartItem>;
}
export interface UserProfile {
    name: string;
    email: string;
    shippingAddress: string;
}
export interface StoreMetadata {
    contactInfo: string;
    name: string;
    description: string;
    logoUrl: string;
    paymentInfo: string;
}
export enum OrderStatus {
    cancelled = "cancelled",
    pending = "pending",
    paid = "paid",
    completed = "completed"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    archiveProduct(productId: bigint): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createProduct(product: Product): Promise<bigint>;
    createStore(metadata: StoreMetadata, storeAddress: string, paymentAddress: string): Promise<bigint>;
    getAllOrders(): Promise<Array<Order>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getOrderHistory(): Promise<Array<Order>>;
    getProducts(): Promise<Array<Product>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    placeOrder(items: Array<CartItem>, total: bigint, currency: Currency): Promise<bigint>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateOrderStatus(orderId: bigint, status: OrderStatus): Promise<void>;
    updateProduct(productId: bigint, product: Product): Promise<void>;
    updateStoreMetadata(storeId: bigint, metadata: StoreMetadata): Promise<void>;
}
