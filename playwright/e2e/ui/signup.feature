@ui

Feature: Account registration

  Background:
    Given I open the DemoBlaze application

  Scenario: Sign up with a new account
    When I sign up with a new account
    Then the sign-up message should be "Sign up successful."

  Scenario: Reject a duplicate account
    When I sign up with the existing account
    Then the sign-up message should be "This user already exist."

  Scenario: Reject an empty sign-up form
    When I submit the empty sign-up form
    Then the sign-up message should be "Please fill out Username and Password."