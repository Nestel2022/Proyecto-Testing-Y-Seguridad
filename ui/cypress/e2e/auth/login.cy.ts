/// <reference types="cypress" />

describe('Login Flow', () => {
  beforeEach(() => {
    cy.visit('/login');
  });

  it('muestra error al intentar enviar con campos vacíos', () => {
    // Submit sin email ni password
    cy.get('input[type="submit"]').click();

    // Verificar mensaje de error de validación
    cy.contains('Usuario o contraseña no pueden estar vacíos').should('be.visible');
  });

  it('login exitoso con mock', () => {
    cy.mockLoginApi();

    // Llenar formulario y enviar
    cy.get('input[name="email"]').type('user@test.com');
    cy.get('input[name="password"]').type('patata');
    cy.get('input[type="submit"]').click();

    // Verificar que la petición se envía correctamente y navegación
    cy.wait('@loginSuccess').its('request').then((req) => {
      expect(req.method).to.eq('POST');
      expect(req.url).to.include('/auth/login');
      // opcional: validar payload si aplica
      // expect(req.body).to.have.keys(['email', 'password']);
    });

    cy.url().should('include', '/admin');
    // Verificar que se guardó el token y la autenticación está activa
    cy.checkAuth();
  });

  it('login fallido muestra error y mantiene /login', () => {
    cy.mockLoginApi({ success: false });

    // Llenar formulario y enviar
    cy.get('input[name="email"]').type('user@test.com');
    cy.get('input[name="password"]').type('wrong');
    cy.get('input[type="submit"]').click();

    // Verificar error de API y mensaje en pantalla
    cy.wait('@loginError');
    cy.contains('Inicio inválido').should('be.visible');

    // Seguimos en /login
    cy.url().should('include', '/login');
  });

  it('muestra indicador de loading mientras espera respuesta', () => {
    cy.mockLoginApi({ delay: 1000 });

    // Completar y enviar para activar loading
    cy.get('input[name="email"]').type('user@test.com');
    cy.get('input[name="password"]').type('patata');
    cy.get('input[type="submit"]').click();

    // Verificar indicador de loading (texto i18n: "cargando...")
    cy.contains('cargando...').should('be.visible');

    // Termina la solicitud para no dejar colgado el test
    cy.wait('@loginSuccess');
  });
});
