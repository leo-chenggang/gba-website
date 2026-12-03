describe('首页与导航', () => {
  it('首页加载并显示站点名', () => {
    cy.visit('/')
    cy.contains('港壹醫').should('exist')
  })

  it('导航跳转健康资讯', () => {
    cy.visit('/')
    cy.contains('健康资讯').click()
    cy.url().should('include', '/health-info')
  })

  it('导航跳转慢病权益包', () => {
    cy.visit('/')
    cy.contains('慢病权益包').click()
    cy.url().should('include', '/rights')
  })

  it('导航跳转处方药配对', () => {
    cy.visit('/')
    cy.contains('处方药配对').click()
    cy.url().should('include', '/pairings')
  })
})
