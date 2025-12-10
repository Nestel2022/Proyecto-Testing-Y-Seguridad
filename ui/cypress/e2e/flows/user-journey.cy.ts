describe('User Journey: Landing → Dashboard → Login', () => {
  it('completa el flujo y valida peticiones', () => {
    // Configurar todos los mocks antes de empezar el flujo
    cy.mockDashboardApi();
    cy.mockLoginApi();

    // 1) Visitar la landing page y verificar título visible
    cy.visit('/');
    cy.url().should('include', '/');
    cy.contains('Bienvenido a mi Portfolio');

    // 2) Navegar al dashboard y verificar datos cargados
    cy.visit('/dashboard');
    cy.url().should('include', '/dashboard');
    cy.wait(['@getAboutMe', '@getProjects']);
    cy.contains('Test User');
    cy.contains('Test Project');

    // 3) Navegar a login y verificar formulario funcional
    cy.visit('/login');
    cy.url().should('include', '/login');
    cy.get('input[name="email"]').type('test@example.com');
    cy.get('input[name="password"]').type('Password123!');
    cy.get('input[type="submit"]').click();

    // Verificar que la petición se envía correctamente
    cy.wait('@loginSuccess').its('request').then((req: any) => {
      expect(req.method).to.eq('POST');
      expect(req.url).to.include('/auth/login');
      const bodyText = typeof req.body === 'string' ? req.body : String(req.body);
      expect(bodyText).to.include('email=test%40example.com');
      expect(bodyText).to.include('password=Password123!');
    });

    // Verificar que el login redirige y que hay token
    cy.url().should('include', '/admin');
    cy.checkAuth();
  });
});
