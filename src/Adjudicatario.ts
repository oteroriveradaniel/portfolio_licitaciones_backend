export class Adjudicatario {
  id: string;
  identifier: string;
  isSupplierFor: string;
  isBuyerFor: string;
  numberOfTenders: number;
  awardValueAmount: number;
  awardDate: Date;

  constructor(
    id: string, 
    identifier: string, 
    isSupplierFor: string, 
    isBuyerFor: string, 
    numberOfTenders: number, 
    awardValueAmount: number, 
    awardDate: Date, 
  ) {
    this.id = id;
    this.identifier = identifier;
    this.isSupplierFor = isSupplierFor;
    this.isBuyerFor = isBuyerFor;
    this.numberOfTenders = numberOfTenders;
    this.awardValueAmount = awardValueAmount;
    this.awardDate = awardDate;
  }
}