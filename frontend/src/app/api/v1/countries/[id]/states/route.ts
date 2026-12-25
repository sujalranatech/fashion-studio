import { Country, State } from "country-state-city";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!Country.getCountryByCode(id)) {
    return Response.json({ isOk: false, message: "Country not found." }, { status: 404 });
  }
  const data = State.getStatesOfCountry(id).map(state => ({
    _id: `${id}:${state.isoCode}`,
    countryId: id,
    stateName: state.name,
  }));
  return Response.json({ isOk: true, data });
}
