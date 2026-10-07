export type AddressType = "home" | "work" | "office";

export type AddressFormValues = {
  fullName: string;
  phone: string;
  altPhone: string;
  addressLine: string;
  locality: string;
  houseNo?: string;
  roadArea?: string;
  landmark: string;
  pincode: string;
  city: string;
  state: string;
  addressType: AddressType;
  isDefault: boolean;
  saveAddress: boolean;
};

export type SavedAddress = AddressFormValues & {
  id: string;
  userId?: number;
  createdAt: string;
  updatedAt?: string;
};
