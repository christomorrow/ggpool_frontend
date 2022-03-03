/*
 * Endpoint: /api/account_info
 */

export interface AccountInfo {
  launcher_id: string;
  username: string;
  setting: AccountSetting;
  harvesters: Harvester[];
  discord_verified: boolean;
}


export interface AccountSetting {
  launcher_alias: string;
  discord_username: string;
  enable_notify: boolean;
}


export interface Harvester {
  id: string;
  setting: HarvesterSetting;
}


export interface HarvesterSetting {
  alias: string;
  hide: boolean;
}
