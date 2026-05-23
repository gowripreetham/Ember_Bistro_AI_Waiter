export const tests = [
  {
    name: 'Ambiguous drink option inside multi-item order',
    cartState: 'Cart is empty.',
    message: 'Give me a spicy burger, a lemonade, and onion rings',
    expected: {
      actions: [
        { action: 'clarify' }
      ]
    }
  },
  {
    name: 'Multiple chicken-like cart items should clarify removal',
    cartState: `
Cart has:
- Crispy Chicken Sandwich | itemId: crispy-chicken | quantity: 1 | option: Spicy | price: 15.99
- Grilled Salmon | itemId: salmon | quantity: 1 | option: null | price: 24.99
`,
    message: 'Remove the sandwich',
    expected: {
      actions: [
        { action: 'remove', itemId: 'crispy-chicken' }
      ]
    }
  },
  {
    name: 'Ambiguous it after multiple cart items',
    cartState: `
Cart has:
- Ember Burger | itemId: ember-burger | quantity: 1 | option: Regular | price: 16.99
- Crispy Chicken Sandwich | itemId: crispy-chicken | quantity: 1 | option: Regular | price: 15.99
`,
    message: 'Make it spicy',
    expected: {
      actions: [
        { action: 'clarify' }
      ]
    }
  },
  {
    name: 'Complex swap with option requirement should clarify',
    cartState: `
Cart has:
- Iced Tea | itemId: iced-tea | quantity: 1 | option: Peach | price: 3.99
`,
    message: 'Actually swap my tea for a lemonade',
    expected: {
      actions: [
        { action: 'clarify' }
      ]
    }
  },
  {
    name: 'Add two more to existing quantity',
    cartState: `
Cart has:
- Lemonade | itemId: lemonade | quantity: 2 | option: Mango | price: 4.99
`,
    message: 'Add two more mango lemonades',
    expected: {
      actions: [
        { action: 'update_quantity', itemId: 'lemonade', quantity: 4 }
      ]
    }
  },
  {
    name: 'Specific quantity replaces existing quantity',
    cartState: `
Cart has:
- Ember Burger | itemId: ember-burger | quantity: 2 | option: Spicy | price: 16.99
`,
    message: 'Actually make it five burgers total',
    expected: {
      actions: [
        { action: 'update_quantity', itemId: 'ember-burger', quantity: 5 }
      ]
    }
  },
  {
    name: 'Negative quantity should clarify',
    cartState: `
Cart has:
- Onion Rings | itemId: onion-rings | quantity: 1 | option: null | price: 6.99
`,
    message: 'Make that negative two onion rings',
    expected: {
      actions: [
        { action: 'clarify' }
      ]
    }
  },
  {
    name: 'Off-menu plus valid item in same message',
    cartState: 'Cart is empty.',
    message: 'Add sushi and a lava cake',
    expected: {
      actions: [
        { action: 'add', itemId: 'lava-cake' }
      ]
    }
  },
  {
    name: 'Remove one of quantity greater than one',
    cartState: `
Cart has:
- Craft Soda | itemId: craft-soda | quantity: 3 | option: Cola | price: 3.99
`,
    message: 'Remove one soda',
    expected: {
      actions: [
        { action: 'update_quantity', itemId: 'craft-soda', quantity: 2 }
      ]
    }
  },
  {
    name: 'Confusing natural language with correction',
    cartState: 'Cart is empty.',
    message: 'I want a burger, wait no make that the spicy chicken sandwich instead',
    expected: {
      actions: [
        { action: 'add', itemId: 'crispy-chicken', option: 'Spicy' }
      ]
    }
  },
  {
    name: 'Customizations on multiple items',
    cartState: 'Cart is empty.',
    message: 'Add a spicy burger with no tomato and a mango lemonade with light ice',
    expected: {
      actions: [
        {
          action: 'add',
          itemId: 'ember-burger',
          option: 'Spicy',
          customizations: [
            { type: 'removal', targetIncludes: 'tomato' }
          ]
        },
        {
          action: 'add',
          itemId: 'lemonade',
          option: 'Mango',
          customizations: [
            { type: 'removal', targetIncludes: 'ice' }
          ]
        }
      ]
    }
  },
  {
    name: 'Pronoun reference with one clear cart item',
    cartState: `
Cart has:
- Ribeye Steak | itemId: ribeye | quantity: 1 | option: Medium Rare | price: 38.99
`,
    message: 'Actually make it medium',
    expected: {
      actions: [
        { action: 'update_option', itemId: 'ribeye', option: 'Medium' }
      ]
    }
  }
]