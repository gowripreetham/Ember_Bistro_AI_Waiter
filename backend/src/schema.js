// schema.js — Complete Cart Action Schema
// Every AI response must match this structure.
//
// Important design idea:
// itemId identifies the menu item.
// cartLineId identifies the specific cart row.
//
// Example:
// itemId: "ember-burger" can appear multiple times in the cart:
// - line_1: Ember Burger, Regular
// - line_2: Ember Burger, Spicy
//
// For ADD actions, the AI does not need cartLineId because the app creates it.
// For REMOVE / UPDATE actions, the AI should use cartLineId when modifying
// an item that already exists in the cart.

const CartItemSchema = {
  // Created by frontend/backend cart logic, not by the AI during add
  cartLineId: "string — unique id for this specific cart row",

  // Menu identity
  itemId: "string — matches id in menu.json",
  name: "string — human readable item name",

  // Cart details
  quantity: "number",
  option: "string | null",
  price: "number — price per single item",

  customizations: [
    {
      type: "removal | addition",
      target: "string — what to remove or add",
      price_adjustment: "number — 0 if removal, positive if addition"
    }
  ]
}

const CartActionSchema = {
  actions: [
    {
      action: "add | remove | update_quantity | update_option | update_customization | clear | none | clarify",

      // Required for: remove, update_quantity, update_option, update_customization
      // Optional for now, but preferred whenever modifying an existing cart item
      cartLineId: "string — unique cart row id from CURRENT CART",

      // Required for: add
      // Also included for remove/update actions for readability and fallback matching
      itemId: "string — matches id in menu.json",
      name: "string — human readable item name",

      // Required for: add, update_quantity
      quantity: "number",

      // Required for: add, update_option
      // Helpful for remove/update when cartLineId is not available
      // null if item has no options
      option: "string | null",

      // Required for: add
      price: "number — price per single item",

      // Required for: add, update_customization
      customizations: [
        {
          type: "removal | addition",
          target: "string — what to remove or add",
          price_adjustment: "number — 0 if removal, positive if addition"
        }
      ],

      // Required for: clarify
      question: "string — what to ask the user",
      options: ["array of option strings to present"]
    }
  ],

  response: "string — friendly conversational reply"
}

export { CartItemSchema, CartActionSchema }