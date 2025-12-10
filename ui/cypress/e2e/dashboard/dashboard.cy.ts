/// <reference types="cypress" />

describe('Dashboard', () => {
  beforeEach(() => {
    cy.visitWithMocks('/dashboard');
    cy.wait(['@getAboutMe', '@getProjects']);
  });

  it('Carga datos del dashboard y los muestra', () => {
    // Verificar por texto visible usando los valores del mock por defecto
    cy.contains('Nombre').should('exist');
    cy.contains('Test User').should('exist');
    cy.contains('Test Project').should('exist');
  });

  it('Muestra estado de loading mientras carga', () => {
    cy.visitWithMocks('/dashboard', { delay: 1000 });
    cy.contains('Loading data').should('exist');
    cy.wait(['@getAboutMe', '@getProjects']);
    cy.contains('Loading data').should('not.exist');
  });

  it('Carga dashboard con delay de 500ms y muestra datos', () => {
    cy.visitWithMocks('/dashboard', { delay: 500 });
    cy.wait(['@getAboutMe', '@getProjects']);
    cy.contains('Test User').should('exist');
    cy.contains('Test Project').should('exist');
  });

  it('Muestra mensaje de error cuando las APIs fallan', () => {
    cy.visitWithMocks('/dashboard', { error: true });
    cy.contains('Error en la búsqueda').should('exist');
  });

  it('Navega a Home desde el header y cambia la URL', () => {
    cy.wait(['@getAboutMe', '@getProjects']);
    cy.contains('Inicio').click();
    cy.url().should('match', /\/$/);
  });
});
