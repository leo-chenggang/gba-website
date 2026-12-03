describe('权益包与处方药配对', () => {
  it('权益包列表页加载', () => {
    cy.visit('/rights')
    cy.contains('权益包').should('exist')
  })

  it('处方药配对页加载', () => {
    cy.visit('/pairings')
    cy.contains('配对').should('exist')
  })

  it('药品对照（内地↔香港）加载', () => {
    cy.visit('/')
    cy.contains('药品对照').should('exist')
  })
})
