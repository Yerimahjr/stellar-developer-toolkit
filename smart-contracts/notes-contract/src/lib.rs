#![no_std]

use soroban_sdk::{contract, contractimpl, contracttype, Address, Env, String};

#[contracttype]
#[derive(Clone)]
pub enum DataKey {
    Note(Address),
}

#[contract]
pub struct DeveloperNotesContract;

#[contractimpl]
impl DeveloperNotesContract {
    pub fn set_note(env: Env, author: Address, note: String) {
        author.require_auth();
        env.storage()
            .persistent()
            .set(&DataKey::Note(author), &note);
    }

    pub fn get_note(env: Env, author: Address) -> Option<String> {
        env.storage().persistent().get(&DataKey::Note(author))
    }

    pub fn remove_note(env: Env, author: Address) {
        author.require_auth();
        env.storage().persistent().remove(&DataKey::Note(author));
    }
}

#[cfg(test)]
mod test {
    extern crate std;

    use soroban_sdk::{testutils::Address as _, Address, Env, String};

    use crate::{DeveloperNotesContract, DeveloperNotesContractClient};

    #[test]
    fn stores_and_removes_developer_note() {
        let env = Env::default();
        env.mock_all_auths();

        let contract_id = env.register(DeveloperNotesContract, ());
        let client = DeveloperNotesContractClient::new(&env, &contract_id);
        let author = Address::generate(&env);
        let note = String::from_str(&env, "Document Horizon network assumptions.");

        client.set_note(&author, &note);
        assert_eq!(client.get_note(&author), Some(note));

        client.remove_note(&author);
        assert_eq!(client.get_note(&author), None);
    }
}
