describe('Responsive: Mobile viewport behaviors', () => {
  beforeEach(() => {
    cy.viewport('iphone-x');
  });

  it('landing se muestra correctamente en mobile', () => {
    cy.visit('/');
    cy.contains('Bienvenido a mi Portfolio').should('be.visible');
    // Sin scroll horizontal en mobile
    cy.window().then((win) => {
      const hasHScroll = win.document.body.scrollWidth > win.innerWidth;
      expect(hasHScroll).to.eq(false);
    });
  });

  it('dashboard carga datos y se adapta en mobile', () => {
    cy.mockDashboardApi();
    cy.visit('/dashboard');
    cy.wait(['@getAboutMe', '@getProjects']);
    cy.contains('Test User').should('be.visible');
    cy.contains('Test Project').should('be.visible');
    // Sin scroll horizontal en mobile
    cy.window().then((win) => {
      const hasHScroll = win.document.body.scrollWidth > win.innerWidth;
      expect(hasHScroll).to.eq(false);
    });
  });
});
