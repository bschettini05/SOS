import {
    createContext,
    PropsWithChildren,
    useCallback,
    useContext,
    useEffect,
    useState,
} from 'react';

import * as Location from 'expo-location';

type LocationContextData = {
    countryCode: string | null,
    countryName: string | null,
    permissionStatus: Location.PermissionStatus | null;
    loading: boolean;
    error: string | null;
    refreshLocation: () => Promise<void>;
    requestLocationPermission: () => Promise<boolean>;
};

const LocationContext = createContext<LocationContextData | undefined>(
    undefined
);



export function LocationProvider({ children }: PropsWithChildren) {
    const [countryCode, setCountryCode] = useState<string | null>(null);
    const [countryName, setCountryName] = useState<string | null>(null);
    const [permissionStatus, setPermissionStatus] = useState<Location.PermissionStatus | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    
    async function getCountryData(loc : Location.LocationObject) {
        try {
            const address = await Location.reverseGeocodeAsync({
                latitude: loc.coords.latitude,
                longitude: loc.coords.longitude,
            });

            return Object({ 
                countryCode: address[0]?.isoCountryCode,
                countryName: address[0]?.country
            });
        }
        catch (error) {
            console.error('Erro ao solicitar endereço:', error);
            setError('Não foi possível solicitar o endereço.');
            
            return null;
        }
    }


    const requestLocationPermission = useCallback(async () => {
        try {
            const permission = await Location.requestForegroundPermissionsAsync();
            setPermissionStatus(permission.status);

            if (permission.status !== Location.PermissionStatus.GRANTED) {
                setError('A permissão de localização foi negada. Autorize o acesso nas configurações do dispositivo.');

                return false;
            }

            setError(null);  
            return true;
        } catch (error) {
            console.error('Erro ao solicitar permissão:', error);
            setError('Não foi possível solicitar a permissão de localização.');
            return false;
        }
    }, []);

    const refreshLocation = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const servicesEnabled = await Location.hasServicesEnabledAsync();

            if (!servicesEnabled) {
                setError('Os serviços de localização do dispositivo estão desativados.');
                return;
            }

            const currentPermission = await Location.getForegroundPermissionsAsync();
            let hasPermission = currentPermission.status === Location.PermissionStatus.GRANTED;
            setPermissionStatus(currentPermission.status);

            if (!hasPermission) {
                hasPermission = await requestLocationPermission();
            }

            if (!hasPermission) {
                return;
            }

            const currentLocation = await Location.getCurrentPositionAsync({
                accuracy: Location.Accuracy.Balanced,
            });

            const countryData = await getCountryData(currentLocation);
            setCountryCode(countryData?.countryCode);
            setCountryName(countryData?.countryName);
        } catch (error) {
            console.error('Erro ao obter localização:', error);
            setError('Não foi possível obter a localização atual. Verifique se o GPS está ativado.');
        } finally { 
            setLoading(false);
        }
    }, [requestLocationPermission]);

    useEffect(() => {
        refreshLocation();
    }, [refreshLocation]);

    return (
        <LocationContext.Provider
        value={{
            countryCode,
            countryName,
            permissionStatus,
            loading,
            error,
            refreshLocation,
            requestLocationPermission,
        }}
        >
        {children}
        </LocationContext.Provider>
    );
}

export function useLocation() {
  const context = useContext(LocationContext);

  if (context === undefined) {
    throw new Error(
      'useLocation deve ser utilizado dentro de um LocationProvider.'
    );
  }

  return context;
}