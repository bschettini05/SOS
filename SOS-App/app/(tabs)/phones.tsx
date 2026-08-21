import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  Phone,
  getAllCountriesPhones,
} from '@/services/countryPhonesService';

type DataSource = 'local' | 'api' | 'expired-local';

export default function PhonesScreen() {
  const [phones, setPhones] = useState<Phone[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [source, setSource] = useState<DataSource | null>(null);
  const [updatedAt, setUpdatedAt] = useState<number | null>(null);

  async function loadPhones() {
    try {
      setIsLoading(true);
      setError(null);
      const result = await getAllCountriesPhones();
      if (!Array.isArray(result.data)) {
        throw new Error(
          'A API não retornou uma lista válida de telefones.'
        );
      }
      setPhones(result.data);
      setSource(result.source);
      setUpdatedAt(result.updatedAt);
    } catch (caughtError) {
      console.error(
        'Erro ao carregar telefones:',
        caughtError
      );
      const message =
        caughtError instanceof Error
          ? caughtError.message
          : 'Ocorreu um erro desconhecido.';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadPhones();
  }, []);

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
        <Text>
          Carregando telefones...
        </Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>
          {error}
        </Text>
        <Pressable
          style={styles.button}
          onPress={loadPhones}
        >
          <Text style={styles.buttonText}>
            Tentar novamente
          </Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <FlatList
        data={phones}
        style={styles.list}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator
        keyExtractor={(item, index) =>
          `${item.countryIso3Code}-${item.category}-${item.number}-${index}`
        }
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.status}>
              {source === 'api' &&
                'Dados atualizados pela API'}
              {source === 'local' &&
                'Dados carregados do celular'}
              {source === 'expired-local' &&
                'API indisponível. Exibindo dados locais antigos'}
            </Text>
            {updatedAt !== null && (
              <Text style={styles.date}>
                Última atualização:{' '}
                {new Date(updatedAt).toLocaleString('pt-BR')}
              </Text>
            )}
            <Pressable
              style={styles.button}
              onPress={loadPhones}
            >
              <Text style={styles.buttonText}>
                Verificar atualização
              </Text>
            </Pressable>
          </View>
        }
        renderItem={({ item }) => (
          <View style={[
            styles.card,
            item.category === 'Firemen' && styles.firemanCard,
            item.category === 'Police' && styles.policeCard,
            item.category === 'Health' && styles.healthCard,
          ]}>
            <Text style={[
              styles.phoneNumber,
              (item.category === 'Firemen' || item.category === 'Police') && styles.colorMainText,
            ]}>
              {item.number}
            </Text>
            <Text style={[
              styles.category,
              (item.category === 'Firemen' || item.category === 'Police') && styles.colorAuxText,
            ]}>
              {item.category}
            </Text>
            <Text style={[
              styles.countryName,
              (item.category === 'Firemen' || item.category === 'Police') && styles.colorMainText,
            ]}>
              {item.countryName}
            </Text>
            <Text style={[
              styles.countryCode,
              (item.category === 'Firemen' || item.category === 'Police') && styles.colorAuxText,
            ]}>
              ISO2: {item.countryIso2Code}
            </Text>
            <Text style={[
              styles.countryCode,
              (item.category === 'Firemen' || item.category === 'Police') && styles.colorAuxText,
            ]}>
              ISO3: {item.countryIso3Code}
            </Text>
          </View>
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            Nenhum telefone encontrado.
          </Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  list: {
    flex: 1,
  },
  listContent: {
    padding: 25,
  },
  header: {
    width: '100%',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    padding: 24,
  },
  status: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  date: {
    color: '#666666',
    marginBottom: 16,
  },
  error: {
    color: '#b00020',
    textAlign: 'center',
  },
  button: {
    backgroundColor: '#0066cc',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 16,
  },
  buttonText: {
    color: '#ffffff',
    fontWeight: '600',
    textAlign: 'center',
  },
  card: {
    backgroundColor: '#eeeeee',
    borderRadius: 8,
    marginBottom: 20,
    padding: 16,
  },
  phoneNumber: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 4,
  },
  category: {
    fontSize: 15,
    color: '#666666',
    marginBottom: 12,
  },
  countryName: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  countryCode: {
    color: '#666666',
    marginTop: 2,
  },
  emptyText: {
    color: '#666666',
    textAlign: 'center',
    marginTop: 32,
  },
  firemanCard: {
    backgroundColor: '#d15151',
    borderColor: '#ff0000',
    borderWidth: 2,
  },
  policeCard: {
    backgroundColor: '#5480b9',
    borderColor: '#0051ff',
    borderWidth: 2,
  },
  healthCard: {
    backgroundColor: '#bcffc5',
    borderColor: '#009625',
    borderWidth: 2,
  },
  colorMainText: {
    color: '#ffffff',
  },
  colorAuxText: {
    color: '#e6e6e6',
  },
});