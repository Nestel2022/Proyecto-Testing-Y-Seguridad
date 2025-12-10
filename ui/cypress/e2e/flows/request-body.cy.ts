describe('Verificación de Request Body en Login', () => {
  it('debe enviar credenciales correctamente', () => {
    cy.intercept('POST', '**/auth/login', (req) => {
      // Intenta leer como URLSearchParams iterable
      let parsed: Record<string, any> | null = null;
      try {
        const hasEntries = req.body && typeof (req.body as any).entries === 'function';
        if (hasEntries) {
          const entries = Array.from((req.body as any).entries());
          parsed = Object.fromEntries(entries);
        }
      } catch {}

      if (parsed) {
        expect(parsed.email).to.eq('test@example.com');
        expect(parsed.password).to.eq('Password123!');
      } else {
        // Fallback: tratar como string
        const bodyText = typeof req.body === 'string' ? (req.body as string) : String(req.body || '');
        expect(bodyText).to.include('email=test%40example.com');
        expect(bodyText).to.include('password=Password123%21');
      }

      // Responder con JWT válido (la app decodifica y verifica expiración)
      const validJwtToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJfaWQiOiI1MDdmMWY3N2JjZjg2Y2Q3OTk0MzkwMTEiLCJlbWFpbCI6InRlc3RAZXhhbXBsZS5jb20iLCJpYXQiOjE3MDAwMDAwMDAsImV4cCI6MTkwMDAwMDAwMH0.Qs8nKjZ7GJXK7YjA_rOqwM7hK5dYWLNg8c3d_mLc8Z0';
      req.reply({ statusCode: 200, body: { token: validJwtToken } });
    }).as('login');

    cy.visit('/login');
    cy.get('input[name="email"]').type('test@example.com');
    cy.get('input[name="password"]').type('Password123!');
    cy.get('input[type="submit"]').click();

    cy.wait('@login');
    cy.url().should('include', '/admin');
  });
});
