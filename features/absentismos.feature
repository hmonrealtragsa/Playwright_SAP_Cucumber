# language: en

@absentismos

Feature: SIDO2 Absentism API - SAP integration
  As an API consumer
  I want to create and check absentisms through the Absentism API
  So that the absentisms are correctly reflected in SAP

  @api  @CP-01
  Scenario: Create absentism fails when the start date is after the end date
    When User Call "Absentismos" API with method "POST" and body "Body_Error_FechaInicioMayorFechaFin"
    Then The API response has the status code "400" and contains the "mensaje" field with the value "El absentismo no puede tener la fecha de fin anterior a la de inicio."

  @api  @CP-02
  Scenario: Create absentism with too many days returns 400 and the expected response file
    When User Call "Absentismos" API with method "POST" and body "Body_Error_SolicitudDemasiadosDias"
    Then The API response has the status code "400" and the body matches the response file "Response_Error_SolicitudDemasiadosDias"

  @api  @CP-03
  Scenario: Create absentism with too many days returns 400 and the expected response file (repeat)
    When User Call "Absentismos" API with method "POST" and body "Body_Error_SolicitudDemasiadosDias"
    Then The API response has the status code "400" and the body matches the response file "Response_Error_SolicitudDemasiadosDias"  

  @api  @CP-04
  Scenario: Create absentism and delete it
    When User Call "Absentismos" API with method "POST" and body "Body_Create_AbsentismOk"
    Then The API response has the status code "200" and contains the "success" field with the value "true"
    And User Call "AbsentismosPorId" API with method "DELETE" and body ""


  @api  @CP-05
  Scenario: Create absentism, update its comment and delete it
    When User Call "Absentismos" API with method "POST" and body "Body_Create_AbsentismOk"
    And The API response has the status code "200" and contains the "success" field with the value "true"
    And User Call "AbsentismosPorId" API with method "PUT" and body "Body_Modify_Observaciones_Field"
    And The API response has the status code "200" and contains the "success" field with the value "true"
    And User Call "AbsentismosPorId" API with method "GET" and body ""
    Then The API response has the status code "200" and contains the "comment" field with the value "Se ha hecho un update del comentario"
    And User Call "AbsentismosPorId" API with method "DELETE" and body ""



  @api  @CP-06 
  Scenario Outline: Create absentism, update the <Campo> field and delete it
    When User Call "Absentismos" API with method "POST" and body "Body_Create_AbsentismOk"
    And The API response has the status code "200" and contains the "success" field with the value "true"
    And User Call "AbsentismosPorId" API with method "PUT" and body "<Put_Update>"
    And The API response has the status code "200" and contains the "success" field with the value "true"
    And User Call "AbsentismosPorId" API with method "GET" and body ""
    Then The API response has the status code "200" and contains the "<Campo>" field with the value "<Value>"
    And User Call "AbsentismosPorId" API with method "DELETE" and body ""

  Examples:
   | Put_Update                        |    Campo                     |               Value                 |
   | Body_Modify_Observaciones_Field   |        comment               |Se ha hecho un update del comentario |
   | Body_Modify_FechaInicio_Field     |      fechaInicio             |     2026-12-17T00:00:00             |
   | Body_Modify_FechaFinal_Field      |      fechaFin               |     2026-12-20T00:00:00              |




  @CP-07 @sap-web
  Scenario: Create absentism via API and verify its fields in SAP Gestionar datos
    When User Call "Absentismos" API with method "POST" and body "Body_Create_AbsentismOk"
    And The API response has the status code "200" and contains the "success" field with the value "true"
    And User Navigate to the SAP Success login page
    And User insert "hmonreal@tragsa.es" and "hmonreal_pwd" and click Continue
    And User Navigates to the SuccessFactors home page
    And User click in search button, write "Gestionar datos" and click "Gestionar datos" result
    And User search "Tiempo de empleado" in the object type field and select "Tiempo de empleado"
    And User search the saved idAbsentismo in the record field and select it
    Then User checks the absence fields are shown with their values
      | Campo                  | Valor                                  |
      | Fecha de inicio        | 18/12/2026                             |
      | Tipo de tiempo         | Vacaciones (ES_9043)                   |
      | Fecha de finalización  | 19/12/2026                             |
      | Comentario             | Vacaciones de Clemente 18 Diciembre    |
      | Estado de aprobación   | Pendiente                              |
    And User Call "AbsentismosPorId" API with method "DELETE" and body ""



  @CP-08 @sap-web
  Scenario: Update absentism comment via API and verify the change in SAP Gestionar datos
    When User Call "Absentismos" API with method "POST" and body "Body_Create_AbsentismOK_2"
    And The API response has the status code "200" and contains the "success" field with the value "true"
    And User Navigate to the SAP Success login page
    And User insert "hmonreal@tragsa.es" and "hmonreal_pwd" and click Continue
    And User Navigates to the SuccessFactors home page
    And User Call "AbsentismosPorId" API with method "PUT" and body "Body_Modify_Observaciones_Field"
    And User click in search button, write "Gestionar datos" and click "Gestionar datos" result
    And User search "Tiempo de empleado" in the object type field and select "Tiempo de empleado"
    And User search the saved idAbsentismo in the record field and select it
    Then User checks the absence fields are shown with their values
      | Campo                  | Valor                                 |
      | Fecha de inicio        | 02/12/2026                            |
      | Tipo de tiempo         | Vacaciones (ES_9043)                  |
      | Fecha de finalización  | 03/12/2026                            |
      | Comentario             | Se ha hecho un update del comentario  |
      | Estado de aprobación   | Pendiente                             |
    And User Call "AbsentismosPorId" API with method "DELETE" and body ""

  @CP-09 @sap-web
  Scenario: Create absentism, verify it in SAP and check the purged pop-up after delete
    When User Call "Absentismos" API with method "POST" and body "Body_Create_AbsentismOk_3"
    And The API response has the status code "200" and contains the "success" field with the value "true"
    And User Navigate to the SAP Success login page
    And User insert "hmonreal@tragsa.es" and "hmonreal_pwd" and click Continue
    And User Navigates to the SuccessFactors home page
    And User click in search button, write "Gestionar datos" and click "Gestionar datos" result
    And User search "Tiempo de empleado" in the object type field and select "Tiempo de empleado"
    And User search the saved idAbsentismo in the record field and select it
    And User checks the absence fields are shown with their values
      | Campo                  | Valor                                  |
      | Fecha de inicio        | 20/12/2026                             |
      | Tipo de tiempo         | Vacaciones (ES_9043)                   |
      | Fecha de finalización  | 21/12/2026                             |
      | Comentario             | Vacaciones de Clemente 18 Diciembre    |
      | Estado de aprobación   | Pendiente                              |
    And User Call "AbsentismosPorId" API with method "DELETE" and body ""
    And User click in doAction button and select "Navigate to workflow"
    Then User verifies pop-up with delete information is displayed










    
 