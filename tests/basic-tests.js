export const tests = [
  {
    name: 'Add multiple items with options',
    cartState: 'Cart is empty.',
    message: 'Add two spicy chicken sandwiches and a large sparkling water',
    expected: {
      actions: [
        { action: 'add', itemId: 'crispy-chicken', quantity: 2, option: 'Spicy' },
        { action: 'add', itemId: 'sparkling-water', quantity: 1, option: 'Large' }
      ]
    }
  },
  {
    name: 'Clarify missing lemonade option',
    cartState: 'Cart is empty.',
    message: 'Add a lemonade',
    expected: {
      actions: [{ action: 'clarify' }]
    }
  },
  {
    name: 'Reject off-menu pizza',
    cartState: 'Cart is empty.',
    message: 'Can I get a pepperoni pizza?',
    expected: {
      actions: [{ action: 'none' }]
    }
  },
  {
    name: 'Update quantity instead of duplicate add',
    cartState: `
Cart has:
- Ember Burger | itemId: ember-burger | quantity: 1 | option: Spicy | price: 16.99
`,
    message: 'Add another burger',
    expected: {
      actions: [
        { action: 'update_quantity', itemId: 'ember-burger', quantity: 2 }
      ]
    }
  },
  {
    name: 'Update sandwich option',
    cartState: `
Cart has:
- Crispy Chicken Sandwich | itemId: crispy-chicken | quantity: 1 | option: Regular | price: 15.99
`,
    message: 'Make the sandwich spicy',
    expected: {
      actions: [
        { action: 'update_option', itemId: 'crispy-chicken', option: 'Spicy' }
      ]
    }
  },
  {
    name: 'Swap fries to salad',
    cartState: `
Cart has:
- Truffle Fries | itemId: truffle-fries | quantity: 1 | option: null | price: 9.99
`,
    message: 'Change my fries to a salad',
    expected: {
      actions: [
        { action: 'remove', itemId: 'truffle-fries' },
        { action: 'add', itemId: 'side-salad' }
      ]
    }
  },
  {
    name: 'Clarify steak doneness',
    cartState: 'Cart is empty.',
    message: "I'll have the steak",
    expected: {
      actions: [{ action: 'clarify' }]
    }
  },
  {
    name: 'Clear cart',
    cartState: `
Cart has:
- Ember Burger | itemId: ember-burger | quantity: 1 | option: Spicy | price: 16.99
- Lemonade | itemId: lemonade | quantity: 1 | option: Mango | price: 4.99
`,
    message: 'Start over, remove everything',
    expected: {
      actions: [{ action: 'clear' }]
    }
  },
  {
    name: 'Off-topic weather question',
    cartState: 'Cart is empty.',
    message: "What's the weather like?",
    expected: {
      actions: [{ action: 'none' }]
    }
  },
  {
    name: 'Empty cart removal',
    cartState: 'Cart is empty.',
    message: 'Remove the chicken',
    expected: {
      actions: [{ action: 'none' }]
    }
  },
  {
    name: 'Add item with customization',
    cartState: 'Cart is empty.',
    message: 'Add a spicy chicken sandwich with no pickles and extra sauce',
    expected: {
      actions: [
        {
          action: 'add',
          itemId: 'crispy-chicken',
          option: 'Spicy',
          customizations: [
            { type: 'removal', targetIncludes: 'pickles' },
            { type: 'addition', targetIncludes: 'sauce' }
          ]
        }
      ]
    }
  },
  {
    name: 'Set quantity to zero removes item',
    cartState: `
Cart has:
- Ember Burger | itemId: ember-burger | quantity: 2 | option: Spicy | price: 16.99
`,
    message: 'Make the burgers zero',
    expected: {
      actions: [{ action: 'remove', itemId: 'ember-burger' }]
    }
  }
]