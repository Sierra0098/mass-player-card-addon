export const getHass = () => document.querySelector('home-assistant').hass;

export const getState = (entityId) => getHass().states[entityId];

export const callService = (domain, service, data) => getHass().callService(domain, service, data);

/** The card's own `hass` asks on behalf of the Music Assistant user, see `user-account.js`. */
export async function callServiceWithResponse(domain, service, data, hass = getHass()) {
  const { response } = await hass.callWS({
    type: 'call_service',
    domain,
    service,
    service_data: data,
    return_response: true,
  });
  return response;
}
