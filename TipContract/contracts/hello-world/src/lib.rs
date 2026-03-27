#![no_std]

use soroban_sdk::{
    contract, contractimpl, contracttype, Address, Env
};

#[contract]
pub struct TipContract;

#[contracttype]
#[derive(Clone)]
pub struct Config {
    pub admin: Address,
    pub token: Address,
    pub fee_bps: i128, // basis points (e.g. 500 = 5%)
    pub platform: Address,
}

#[contracttype]
pub enum DataKey {
    Config,
}

#[contractimpl]
impl TipContract {

    // 🔧 Initialize contract
    pub fn init(
        env: Env,
        admin: Address,
        token: Address,
        platform: Address,
        fee_bps: i128,
    ) {
        if env.storage().instance().has(&DataKey::Config) {
            panic!("Already initialized");
        }

        let config = Config {
            admin,
            token,
            fee_bps,
            platform,
        };

        env.storage().instance().set(&DataKey::Config, &config);
    }

    // 💸 Tip function
    pub fn tip(
        env: Env,
        from: Address,
        to: Address,
        amount: i128,
    ) {
        // Auth check
        from.require_auth();

        if amount <= 0 {
            panic!("Invalid amount");
        }

        let config: Config = env
            .storage()
            .instance()
            .get(&DataKey::Config)
            .unwrap();

        let fee = (amount * config.fee_bps) / 10000;
        let creator_amount = amount - fee;

        let token_client = soroban_sdk::token::Client::new(&env, &config.token);

        // Transfer to creator
        token_client.transfer(&from, &to, &creator_amount);

        // Transfer platform fee
        if fee > 0 {
            token_client.transfer(&from, &config.platform, &fee);
        }
    }

    // ⚙️ Update fee (admin only)
    pub fn set_fee(env: Env, new_fee_bps: i128) {
        let mut config: Config = env
            .storage()
            .instance()
            .get(&DataKey::Config)
            .unwrap();

        config.admin.require_auth();

        if new_fee_bps < 0 || new_fee_bps > 10000 {
            panic!("Invalid fee");
        }

        config.fee_bps = new_fee_bps;

        env.storage().instance().set(&DataKey::Config, &config);
    }

    // 🏦 Update platform address
    pub fn set_platform(env: Env, new_platform: Address) {
        let mut config: Config = env
            .storage()
            .instance()
            .get(&DataKey::Config)
            .unwrap();

        config.admin.require_auth();

        config.platform = new_platform;

        env.storage().instance().set(&DataKey::Config, &config);
    }

    // 📖 Get config
    pub fn get_config(env: Env) -> Config {
        env.storage().instance().get(&DataKey::Config).unwrap()
    }
}