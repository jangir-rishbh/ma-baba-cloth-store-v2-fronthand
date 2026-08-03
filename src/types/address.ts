export type AddressType = "home" | "work";

export type AddressFormValues = {
  fullName: string;
  phone: string;
  altPhone: string;
  addressLine: string;
  locality: string;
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
  createdAt: string;
};
