/*
 * Endpoint: /api/account_info
 */

export interface AccountInfo {
  launcher_id: string;
  username: string;
  setting: AccountSetting;
  harvesters: Harvester[];
  discord_verified: boolean;
  payout_address_verified: boolean;
}


export interface AccountSetting {
  launcher_alias: string;
  discord_username: string;
  enable_notify: boolean;
  payout_address: string;
}


export interface Harvester {
  id: string;
  setting: HarvesterSetting;
}


export interface HarvesterSetting {
  alias: string;
  hide: boolean;
}
