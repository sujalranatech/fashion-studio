import { Country } from "country-state-city";

export async function GET() {
  const data = Country.getAllCountries().map(country => ({
    _id: country.isoCode,
    countryName: country.name,
  }));
  return Response.json({ isOk: true, data });
}
