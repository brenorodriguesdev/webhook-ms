/** Outbound authentication when delegating to destination endpoints. */
export type DestinationAuthStrategy =
  | DestinationAuthNone
  | DestinationAuthBearerToken
  | DestinationAuthStaticHeader;

export type DestinationAuthNone = {
  readonly type: "none";
};

export type DestinationAuthBearerToken = {
  readonly type: "bearer_token";
  readonly tokenRef: string;
};

export type DestinationAuthStaticHeader = {
  readonly type: "static_header";
  readonly headerName: string;
  readonly valueRef: string;
};
