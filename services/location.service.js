const { RecipientLocation } = require('../db');
const logger = require('../common/logger.js');
const { default: axios } = require('axios');

const createLocation = async (data) => {
    try {
        return await RecipientLocation.create(data);
    } catch (error) {
        logger.error(`[ERROR] WHILE STORING LOCATION ---> ${JSON.stringify(error)}`);
        throw error;
    }
}

// const getLocationDetails = async(data) => {
//     try {
//         const config = {
//             method: 'POST',
//             url: `${process.env.NODERED_INT_API}n08/get_location`,
//             data
//         }
//         return await axios(config);
//     } catch(error) {
//         logger.error(`[ERROR] WHILE FETCHING THE LOCATION DETAILS ---> ${JSON.stringify(error)}`);
//         throw error;
//     }
// }


const getLocationDetails = async ({ latitude, longitude }) => {
  try {
    const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`;

    const res = await fetch(url);
    const data = await res.json();

    return {
      latitude: Number(latitude),
      longitude: Number(longitude),
      formattedAddress: data.localityInfo?.administrative?.map(a => a.name).join(', ') || '',
      country: data.countryName || '',
      city: data.city || data.locality || '',
      state: data.principalSubdivision || '',
      zipcode: data.postcode || '',
      countryCode: data.countryCode || '',
      neighbourhood: data.locality || '',
      provider: 'bigdatacloud'
    };

  } catch (err) {
    console.error('Reverse Geocode Error:', err);
    throw err;
  }
};

const reverseGeocode = async (locations) => {

  const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${locations.latitude}&longitude=${locations.longitude}&localityLanguage=en`;

  const res = await fetch(url);
  const data = await res.json();
  
  const city = data.city || data.locality;
  const state = data.principalSubdivisionCode || data.principalSubdivision;
  const location = `${city}, ${state}`;

  return location;
}

module.exports = { createLocation, getLocationDetails, reverseGeocode };