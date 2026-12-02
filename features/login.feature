# language: en

@Login

Feature: SAP IAS Login - SuccessFactors
  As a SuccessFactors user
  I want to sign in with my credentials
  So that I can access the home page

  @loginSuccess @happyPath @CP-01 @sap-web
  Scenario: Sign in with valid credentials and reach the home page
    Given User Navigate to the SAP Success login page
    When User insert "hmonreal@tragsa.es" and "hmonreal_pwd" and click Continue
    Then User Navigates to the SuccessFactors home page


  @loginerror @sap-web
  Scenario Outline: Sign in with invalid credentials for <user> shows an error message
    Given User Navigate to the SAP Success login page
    When User insert "<user>" and "<password>" and click Continue
    Then User sees an error message indicating invalid credentials

    Examples:
      | user                  | password       |
      | hmonreal@tragsa.es    | error_testPWD |
      | wrong_user@tragsa.es  | hmonreal_pwd   |




