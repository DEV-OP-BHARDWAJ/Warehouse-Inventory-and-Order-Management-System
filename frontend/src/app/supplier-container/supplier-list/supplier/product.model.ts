export interface Product {
  id: string;
  name: string;
  zoneid: string;
  categoryid: string;
  supplierids: string[];
  price: number;
  description: string;
  updatedat: string;
  inventory: {
    quantity: number;
    expirydate: string;
  }[];
}
