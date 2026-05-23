export const tests = [
  {
    name: 'Remove exact spicy burger by cart row id',
    cartState: `
Cart has:
- id: 1 | itemId: ember-burger | name: Ember Burger | quantity: 1 | option: Regular | price: 16.99 | customizations: none
- id: 2 | itemId: ember-burger | name: Ember Burger | quantity: 1 | option: Spicy | price: 16.99 | customizations: none
`,
    message: 'Remove the spicy burger',
    expected: {
      actions: [
        { action: 'remove', id: 2 }
      ]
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
      actions: [
        { action: 'update_quantity', id: 1, quantity: 2 }
      ]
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
      actions: [
        { action: 'clarify' }
      ]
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
      actions: [
        { action: 'remove', id: 2 }
      ]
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
      actions: [
        { action: 'update_option', id: 1, option: 'Spicy' }
      ]
    }
  }
]