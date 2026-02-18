# Specification

## Summary
**Goal:** Add canister-stored product media (images + optional per-product audio) with admin uploads, hover-to-play audio on product cards, and a refreshed consistent marketplace theme.

**Planned changes:**
- Add backend media storage for uploaded image/audio bytes keyed by generated mediaId, including metadata (contentType, byteSize) and query methods to fetch media by mediaId.
- Update Product schema to reference stored image mediaIds (multiple) and optional audio mediaId, while keeping compatibility with existing image URL-based products.
- Implement conditional Motoko state migration so upgrades preserve existing products and do not trap.
- Extend admin product editor to upload/attach/remove multiple image files (with thumbnail previews) and upload/attach/replace/remove a single audio file per product.
- Update storefront/product detail rendering to display stored images via mediaId fetches.
- Add hover-to-play audio on storefront product cards (start on hover, stop + reset on hover end; no errors when no audio; navigation still works).
- Apply a coherent modern marketplace visual theme across storefront, product cards, and admin product editor (primary accent color not blue/purple; English UI text).

**User-visible outcome:** Admins can upload product images and an optional audio clip stored in-canister; shoppers see uploaded images and hear the product’s audio preview by hovering over product cards, all within a consistent updated theme.
