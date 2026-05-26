
export interface InventoryBatch {
   _id: string;
  quantity: number;
  expirydate: string;
  price: number;
}
 

export interface Product {
  id: string;
  name: string;
  zoneid: string;
  categoryid: string;
  supplierids: string[];
  description?: string;

  inventory: InventoryBatch[];
  updatedat?: string;
}
 

export type ProductWithNames = Product & {
  categoryName?: string;
  zoneName?: string;
  supplierName?: string;
};
