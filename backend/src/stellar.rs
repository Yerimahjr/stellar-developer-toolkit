use data_encoding::BASE32_NOPAD;

const PUBLIC_KEY_VERSION_BYTE: u8 = 6 << 3;

pub fn is_valid_public_account_id(address: &str) -> bool {
    if address.len() != 56 || !address.starts_with('G') {
        return false;
    }

    let decoded = match BASE32_NOPAD.decode(address.as_bytes()) {
        Ok(bytes) => bytes,
        Err(_) => return false,
    };

    if decoded.len() != 35 || decoded[0] != PUBLIC_KEY_VERSION_BYTE {
        return false;
    }

    let payload = &decoded[..33];
    let checksum = u16::from_le_bytes([decoded[33], decoded[34]]);

    crc16_xmodem(payload) == checksum
}

fn crc16_xmodem(bytes: &[u8]) -> u16 {
    let mut crc = 0_u16;

    for byte in bytes {
        crc ^= (*byte as u16) << 8;

        for _ in 0..8 {
            if crc & 0x8000 != 0 {
                crc = (crc << 1) ^ 0x1021;
            } else {
                crc <<= 1;
            }
        }
    }

    crc
}

#[cfg(test)]
mod tests {
    use super::is_valid_public_account_id;

    #[test]
    fn accepts_valid_public_account_id() {
        assert!(is_valid_public_account_id(
            "GAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWHF"
        ));
    }

    #[test]
    fn rejects_invalid_public_account_id() {
        assert!(!is_valid_public_account_id(
            "GAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAXXXX"
        ));
        assert!(!is_valid_public_account_id(
            "SAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWHF"
        ));
    }
}
