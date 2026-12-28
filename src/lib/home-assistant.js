export const getHass = () => document.querySelector('home-assistant').hass;

export const getState = (entityId) => getHass().states[entityId];

export const callService = (domain, service, data) => getHass().callService(domain, service, data);

export async function callServiceWithResponse(domain, service, data) {
  const { response } = await getHass().callWS({
    type: 'call_service',
    domain,
    service,
    service_data: data,
    return_response: true,
  });
  return response;
}
