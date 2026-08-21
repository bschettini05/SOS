import { getStoredApiData } from './localApiStorage';

const API_URL = 'https://sos-api-c6f1.onrender.com';
//const API_URL = 'http://localhost:5055';

export type Phone = {
  number: string;
  category: string;
  countryName: string;
  countryIso2Code: string;
  countryIso3Code: string;
};

export async function getAllCountriesPhones() {
  return getStoredApiData<Phone[]>(
    'countries_phones.json',
    `${API_URL}/api/phones/all`
  );
}