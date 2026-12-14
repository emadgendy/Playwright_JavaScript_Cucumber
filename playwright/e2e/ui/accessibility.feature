@ui @accessibility
Feature: Accessibility

  Scenario: Home page meets WCAG accessibility checks
    Given I open the DemoBlaze application
    Then the page should have no accessibility violations
