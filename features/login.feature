# language: en

Feature: SAP IAS Login (SuccessFactors)
  As a SuccessFactors user
  I want to sign in with my credentials
  So that I can access the home page

  @login @happyPath
  Scenario: The user signs in with valid credentials
    Given User Navigate to the SAP Success login page
    When User insert "hmonreal@tragsa.es" and "hmonreal_pwd" and click Continue
    Then User Navigates to the SuccessFactors home page

