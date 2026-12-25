import { City, State } from "country-state-city";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [countryCode, stateCode] = id.split(":");
  if (!stateCode || !State.getStateByCodeAndCountry(stateCode, countryCode)) {
    return Response.json({ isOk: false, message: "State not found." }, { status: 404 });
  }
  const data = City.getCitiesOfState(countryCode, stateCode).map(city => ({
    _id: `${id}:${city.name}`,
    stateId: id,
    cityName: city.name,
  }));
  return Response.json({ isOk: true, data });
}
