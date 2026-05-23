export const tests = [
  // ============================================================
  // SECTION 1: ID-based cart row identification (your originals)
  // ============================================================
  
  {
    name: 'Remove exact spicy burger by cart row id',
    cartState: `
Cart has:
- id: 1 | itemId: ember-burger | name: Ember Burger | quantity: 1 | option: Regular | price: 16.99 | customizations: none
- id: 2 | itemId: ember-burger | name: Ember Burger | quantity: 1 | option: Spicy | price: 16.99 | customizations: none
`,
    message: 'Remove the spicy burger',
    expected: {
      actions: [{ action: 'remove', id: 2 }]
    }
  },
  {
    name: 'Update quantity for matching existing spicy burger row',
    cartState: `
Cart has:
- id: 1 | itemId: ember-burger | name: Ember Burger | quantity: 1 | option: Spicy | price: 16.99 | customizations: none
`,
    message: 'Add another spicy burger',
    expected: {
      actions: [{ action: 'update_quantity', id: 1, quantity: 2 }]
    }
  },
  {
    name: 'Add different option as new cart line with no id',
    cartState: `
Cart has:
- id: 1 | itemId: ember-burger | name: Ember Burger | quantity: 1 | option: Regular | price: 16.99 | customizations: none
`,
    message: 'Add a spicy burger too',
    expected: {
      actions: [
        { action: 'add', itemId: 'ember-burger', quantity: 1, option: 'Spicy' }
      ]
    }
  },
  {
    name: 'Clarify ambiguous burger removal',
    cartState: `
Cart has:
- id: 1 | itemId: ember-burger | name: Ember Burger | quantity: 1 | option: Regular | price: 16.99 | customizations: none
- id: 2 | itemId: ember-burger | name: Ember Burger | quantity: 1 | option: Spicy | price: 16.99 | customizations: none
`,
    message: 'Remove the burger',
    expected: {
      actions: [{ action: 'clarify' }]
    }
  },
  {
    name: 'Remove customized row by id',
    cartState: `
Cart has:
- id: 1 | itemId: ember-burger | name: Ember Burger | quantity: 1 | option: Spicy | price: 16.99 | customizations: none
- id: 2 | itemId: ember-burger | name: Ember Burger | quantity: 1 | option: Spicy | price: 16.99 | customizations: no tomato
`,
    message: 'Remove the spicy burger with no tomato',
    expected: {
      actions: [{ action: 'remove', id: 2 }]
    }
  },
  {
    name: 'Update option by id when one clear cart row exists',
    cartState: `
Cart has:
- id: 1 | itemId: crispy-chicken | name: Crispy Chicken Sandwich | quantity: 1 | option: Regular | price: 15.99 | customizations: none
`,
    message: 'Make my sandwich spicy',
    expected: {
      actions: [{ action: 'update_option', id: 1, option: 'Spicy' }]
    }
  },

  // ============================================================
  // SECTION 2: Basic add actions
  // ============================================================
  
  {
    name: 'Add a simple item with no options',
    cartState: 'Cart is empty.',
    message: 'Add truffle fries',
    expected: {
      actions: [
        { action: 'add', itemId: 'truffle-fries', quantity: 1 }
      ]
    }
  },
  {
    name: 'Add multiple different items in one message',
    cartState: 'Cart is empty.',
    message: 'Add a spicy ember burger and a large sparkling water',
    expected: {
      actions: [
        { action: 'add', itemId: 'ember-burger', quantity: 1, option: 'Spicy' },
        { action: 'add', itemId: 'sparkling-water', quantity: 1, option: 'Large' }
      ]
    }
  },
  {
    name: 'Add multiple quantity of same item',
    cartState: 'Cart is empty.',
    message: 'Add three orders of truffle fries',
    expected: {
      actions: [
        { action: 'add', itemId: 'truffle-fries', quantity: 3 }
      ]
    }
  },
  {
    name: 'Add same item with two different options as separate lines',
    cartState: 'Cart is empty.',
    message: 'Add one regular burger and one spicy burger',
    expected: {
      actions: [
        { action: 'add', itemId: 'ember-burger', quantity: 1, option: 'Regular' },
        { action: 'add', itemId: 'ember-burger', quantity: 1, option: 'Spicy' }
      ]
    }
  },

  // ============================================================
  // SECTION 3: Missing required options → clarify
  // ============================================================
  
  {
    name: 'Clarify when option-required item has no option specified',
    cartState: 'Cart is empty.',
    message: 'Add a lemonade',
    expected: {
      actions: [{ action: 'clarify' }]
    }
  },
  {
    name: 'Clarify when steak has no doneness specified',
    cartState: 'Cart is empty.',
    message: 'Add a ribeye steak',
    expected: {
      actions: [{ action: 'clarify' }]
    }
  },
  {
    name: 'Clarify only on multi-item order when one item needs option',
    cartState: 'Cart is empty.',
    message: 'Add onion rings, a steak, and a lemonade',
    expected: {
      actions: [{ action: 'clarify' }]
    }
  },

  // ============================================================
  // SECTION 4: Quantity edge cases
  // ============================================================
  
  {
    name: 'Decrease quantity by one when cart has more than one',
    cartState: `
Cart has:
- id: 1 | itemId: ember-burger | name: Ember Burger | quantity: 3 | option: Spicy | price: 16.99 | customizations: none
`,
    message: 'Remove one burger',
    expected: {
      actions: [{ action: 'update_quantity', id: 1, quantity: 2 }]
    }
  },
  {
    name: 'Remove item entirely when quantity is 1 and user says remove one',
    cartState: `
Cart has:
- id: 1 | itemId: ember-burger | name: Ember Burger | quantity: 1 | option: Spicy | price: 16.99 | customizations: none
`,
    message: 'Remove one burger',
    expected: {
      actions: [{ action: 'update_quantity', id: 1, quantity: 0 }]
    }
  },
  {
    name: 'Decrease quantity by two',
    cartState: `
Cart has:
- id: 1 | itemId: truffle-fries | name: Truffle Fries | quantity: 5 | price: 9.99 | customizations: none
`,
    message: 'Take two of those off',
    expected: {
      actions: [{ action: 'update_quantity', id: 1, quantity: 3 }]
    }
  },
  {
    name: 'Set quantity to 0 should remove instead of update',
    cartState: `
Cart has:
- id: 1 | itemId: truffle-fries | name: Truffle Fries | quantity: 2 | price: 9.99 | customizations: none
`,
    message: 'Set my truffle fries to zero',
    expected: {
      actions: [{ action: 'remove', id: 1 }]
    }
  },
  {
    name: 'Increase quantity to specific number',
    cartState: `
Cart has:
- id: 1 | itemId: lemonade | name: Lemonade | quantity: 1 | option: Mango | price: 4.99 | customizations: none
`,
    message: 'Make that three mango lemonades',
    expected: {
      actions: [{ action: 'update_quantity', id: 1, quantity: 3 }]
    }
  },

  // ============================================================
  // SECTION 5: Same-message corrections
  // ============================================================
  
  {
    name: 'Correction with "no wait" — only final intent applied',
    cartState: 'Cart is empty.',
    message: 'Add a mango lemonade. No wait, make that peach iced tea instead.',
    expected: {
      actions: [
        { action: 'add', itemId: 'iced-tea', quantity: 1, option: 'Peach' }
      ]
    }
  },
  {
    name: 'Self-cancelling request results in none',
    cartState: 'Cart is empty.',
    message: 'Add a burger and actually remove the burger',
    expected: {
      actions: [{ action: 'none' }]
    }
  },
  {
    name: 'Correction with "actually" mid-message',
    cartState: 'Cart is empty.',
    message: 'Add the calamari, actually make it the bruschetta instead',
    expected: {
      actions: [
        { action: 'add', itemId: 'bruschetta', quantity: 1 }
      ]
    }
  },

  // ============================================================
  // SECTION 6: Swaps
  // ============================================================
  
  {
    name: 'Simple swap when replacement is fully specified',
    cartState: `
Cart has:
- id: 1 | itemId: truffle-fries | name: Truffle Fries | quantity: 1 | price: 9.99 | customizations: none
`,
    message: 'Change my fries to a side salad',
    expected: {
      actions: [
        { action: 'remove', id: 1 },
        { action: 'add', itemId: 'side-salad', quantity: 1 }
      ]
    }
  },
  {
    name: 'Swap requires clarify when replacement needs an option',
    cartState: `
Cart has:
- id: 1 | itemId: iced-tea | name: Iced Tea | quantity: 1 | option: Peach | price: 3.99 | customizations: none
`,
    message: 'Swap my tea for a lemonade',
    expected: {
      actions: [{ action: 'clarify' }]
    }
  },

  // ============================================================
  // SECTION 7: Partial matches
  // ============================================================
  
  {
    name: 'Partial name maps to single cart row',
    cartState: `
Cart has:
- id: 1 | itemId: crispy-chicken | name: Crispy Chicken Sandwich | quantity: 1 | option: Regular | price: 15.99 | customizations: none
`,
    message: 'Remove the chicken',
    expected: {
      actions: [{ action: 'remove', id: 1 }]
    }
  },
  {
    name: 'None action when removing from empty cart',
    cartState: 'Cart is empty.',
    message: 'Remove the chicken',
    expected: {
      actions: [{ action: 'none' }]
    }
  },
  {
    name: 'Clarify when fragment matches multiple cart rows',
    cartState: `
Cart has:
- id: 1 | itemId: lemonade | name: Lemonade | quantity: 1 | option: Mango | price: 4.99 | customizations: none
- id: 2 | itemId: lava-cake | name: Lava Cake | quantity: 1 | price: 9.99 | customizations: none
`,
    message: 'Remove the la item',
    expected: {
      actions: [{ action: 'clarify' }]
    }
  },

  // ============================================================
  // SECTION 8: Customizations on add
  // ============================================================
  
  {
    name: 'Add item with single removal customization',
    cartState: 'Cart is empty.',
    message: 'Add an ember burger spicy with no tomato',
    expected: {
      actions: [
        {
          action: 'add',
          itemId: 'ember-burger',
          quantity: 1,
          option: 'Spicy',
          customizations: [
            { type: 'removal', targetIncludes: 'tomato' }
          ]
        }
      ]
    }
  },
  {
    name: 'Add item with addition customization',
    cartState: 'Cart is empty.',
    message: 'Add a regular ember burger with extra cheese',
    expected: {
      actions: [
        {
          action: 'add',
          itemId: 'ember-burger',
          quantity: 1,
          option: 'Regular',
          customizations: [
            { type: 'addition', targetIncludes: 'cheese' }
          ]
        }
      ]
    }
  },
  {
    name: 'Add item with multiple mixed customizations',
    cartState: 'Cart is empty.',
    message: 'Add a spicy chicken sandwich with no pickles and extra aioli',
    expected: {
      actions: [
        {
          action: 'add',
          itemId: 'crispy-chicken',
          quantity: 1,
          option: 'Spicy',
          customizations: [
            { type: 'removal', targetIncludes: 'pickles' },
            { type: 'addition', targetIncludes: 'aioli' }
          ]
        }
      ]
    }
  },
  {
    name: 'Light/less treated as removal customization',
    cartState: 'Cart is empty.',
    message: 'Add a side salad with light dressing',
    expected: {
      actions: [
        {
          action: 'add',
          itemId: 'side-salad',
          quantity: 1,
          customizations: [
            { type: 'removal', targetIncludes: 'dressing' }
          ]
        }
      ]
    }
  },

  // ============================================================
  // SECTION 9: Customizations on existing cart items
  // ============================================================
  
  {
    name: 'Customization to existing cart item uses update_customization',
    cartState: `
Cart has:
- id: 1 | itemId: crispy-chicken | name: Crispy Chicken Sandwich | quantity: 1 | option: Regular | price: 15.99 | customizations: none
`,
    message: 'Add no pickles to my chicken sandwich',
    expected: {
      actions: [
        {
          action: 'update_customization',
          id: 1,
          customizations: [{ type: 'removal', targetIncludes: 'pickles' }]
        }
      ]
    }
  },

  // ============================================================
  // SECTION 10: Off-menu and off-topic
  // ============================================================
  
  {
    name: 'Off-menu item returns none',
    cartState: 'Cart is empty.',
    message: 'Add a pepperoni pizza',
    expected: {
      actions: [{ action: 'none' }]
    }
  },
  {
    name: 'Off-topic message returns none',
    cartState: 'Cart is empty.',
    message: 'What is the weather like today?',
    expected: {
      actions: [{ action: 'none' }]
    }
  },
  {
    name: 'Menu question returns none without cart change',
    cartState: 'Cart is empty.',
    message: 'What is the cheapest thing on the menu?',
    expected: {
      actions: [{ action: 'none' }]
    }
  },
  {
    name: 'Menu question while cart has items still returns none',
    cartState: `
Cart has:
- id: 1 | itemId: truffle-fries | name: Truffle Fries | quantity: 1 | price: 9.99 | customizations: none
`,
    message: 'Do you have any vegan options?',
    expected: {
      actions: [{ action: 'none' }]
    }
  },

  // ============================================================
  // SECTION 11: Clear cart
  // ============================================================
  
  {
    name: 'Clear cart action',
    cartState: `
Cart has:
- id: 1 | itemId: ember-burger | name: Ember Burger | quantity: 1 | option: Spicy | price: 16.99 | customizations: none
- id: 2 | itemId: truffle-fries | name: Truffle Fries | quantity: 1 | price: 9.99 | customizations: none
`,
    message: 'Clear my cart',
    expected: {
      actions: [{ action: 'clear' }]
    }
  },
  {
    name: 'Start over phrasing triggers clear',
    cartState: `
Cart has:
- id: 1 | itemId: salmon | name: Grilled Salmon | quantity: 1 | price: 24.99 | customizations: none
`,
    message: 'Actually start over, empty everything',
    expected: {
      actions: [{ action: 'clear' }]
    }
  },

  // ============================================================
  // SECTION 12: Update option vs add (the "too"/"also" rule)
  // ============================================================
  
  {
    name: 'Add a regular burger too when cart has spicy',
    cartState: `
Cart has:
- id: 1 | itemId: ember-burger | name: Ember Burger | quantity: 1 | option: Spicy | price: 16.99 | customizations: none
`,
    message: 'Add a regular burger too',
    expected: {
      actions: [
        { action: 'add', itemId: 'ember-burger', quantity: 1, option: 'Regular' }
      ]
    }
  },
  {
    name: 'Make my burger spicy modifies existing row',
    cartState: `
Cart has:
- id: 1 | itemId: ember-burger | name: Ember Burger | quantity: 1 | option: Regular | price: 16.99 | customizations: none
`,
    message: 'Make my burger spicy',
    expected: {
      actions: [{ action: 'update_option', id: 1, option: 'Spicy' }]
    }
  },
  {
    name: 'Change steak doneness on existing row',
    cartState: `
Cart has:
- id: 1 | itemId: ribeye | name: Ribeye Steak | quantity: 1 | option: Medium | price: 38.99 | customizations: none
`,
    message: 'Make my steak medium rare instead',
    expected: {
      actions: [{ action: 'update_option', id: 1, option: 'Medium Rare' }]
    }
  },

  // ============================================================
  // SECTION 13: Multi-action and mixed-intent
  // ============================================================
  
  {
    name: 'Add and remove in same message',
    cartState: `
Cart has:
- id: 1 | itemId: truffle-fries | name: Truffle Fries | quantity: 1 | price: 9.99 | customizations: none
`,
    message: 'Remove the fries and add a side salad',
    expected: {
      actions: [
        { action: 'remove', id: 1 },
        { action: 'add', itemId: 'side-salad', quantity: 1 }
      ]
    }
  },
  {
    name: 'Multiple updates in same message',
    cartState: `
Cart has:
- id: 1 | itemId: ember-burger | name: Ember Burger | quantity: 1 | option: Regular | price: 16.99 | customizations: none
- id: 2 | itemId: truffle-fries | name: Truffle Fries | quantity: 1 | price: 9.99 | customizations: none
`,
    message: 'Make my burger spicy and double the fries',
    expected: {
      actions: [
        { action: 'update_option', id: 1, option: 'Spicy' },
        { action: 'update_quantity', id: 2, quantity: 2 }
      ]
    }
  }
]