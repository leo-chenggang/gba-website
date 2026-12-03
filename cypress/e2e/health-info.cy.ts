describe('健康资讯', () => {
  it('列表页加载', () => {
    cy.visit('/health-info')
    cy.contains('健康资讯').should('exist')
  })

  it('文章详情页可访问（若有已发布文章）', () => {
    cy.visit('/health-info')
    cy.get('a[href*="/health-info/news/"]').then(($links) => {
      if ($links.length > 0) {
        const href = $links.first().attr('href')!
        cy.visit(href)
        cy.url().should('include', '/health-info/news/')
      } else {
        cy.log('暂无已发布文章，跳过详情页断言')
      }
    })
  })
})
