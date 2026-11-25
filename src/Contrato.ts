export class Contrato {
  _id: string;
  identifier: string;
  title: string;
  description: string;
  valueAmount: number;
  tenderStatus: string;
  mainProcCategory: string;
  additionalProcCategory: string;
  procurementMethod: string;
  procurementMethodDetails: string;
  periodDurationInDays: string;
  tenderSubmissionDeadline: Date;

  constructor(
    _id: string, 
    identifier: string, 
    title: string, 
    description: string, 
    valueAmount: number, 
    tenderStatus: string, 
    mainProcCategory: string,
    additionalProcCategory: string,
    procurementMethod: string,
    procurementMethodDetails: string,
    periodDurationInDays: string,
    tenderSubmissionDeadline: Date, 
  ) {
    this._id = _id;
    this.identifier = identifier;
    this.title = title;
    this.description = description;
    this.valueAmount = valueAmount;
    this.tenderStatus = tenderStatus;
    this.mainProcCategory = mainProcCategory;
    this.additionalProcCategory = additionalProcCategory;
    this.procurementMethod = procurementMethod;
    this.procurementMethodDetails = procurementMethodDetails;
    this.periodDurationInDays = periodDurationInDays;
    this.tenderSubmissionDeadline = tenderSubmissionDeadline;
  }
}