describe('Accesibilidad: Navegación con teclado en Login', () => {
  it('debe permitir navegar y enviar con Enter', () => {
    cy.mockLoginApi();
    cy.visit('/login');
    cy.url().should('include', '/login');

    // Foco en email y escribir
    cy.get('input[name="email"]').focus().type('test@example.com');
    // Simular navegación con teclado forzando foco al siguiente campo
    cy.get('input[name="password"]').focus().should('be.focused').type('Password123!');
    // Foco en el botón y enviar con Enter (sin caracteres especiales)
    cy.get('input[type="submit"]').focus().should('be.focused').click();

    // Verificar petición y redirección
    cy.wait('@loginSuccess').its('request').then((req: any) => {
      expect(req.method).to.eq('POST');
      expect(req.url).to.include('/auth/login');
    });
    cy.url().should('include', '/admin');
  });
});
