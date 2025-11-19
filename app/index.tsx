import { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Platform,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Image,
  StatusBar,
  LogBox,
} from 'react-native';
import * as Notifications from 'expo-notifications';

// Suprimir avisos específicos do expo-notifications no Expo Go
LogBox.ignoreLogs([
  'expo-notifications: Android Push notifications',
  'expo-notifications',
]);

// Configurar como as notificações serão exibidas
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: false,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

// Lista de nomes aleatórios para as transferências
const randomNames = [
  'VMOR COMERCIAL LTDA',
  'Payway Consultoria e Serviços Ltda',
  'Machado de S',
  'Silva Comércio',
  'Oliveira & Filhos',
  'Santos Empreendimentos',
  'Costa Serviços',
  'Almeida Ltda',
  'Ferreira Comércio',
  'Rodrigues & Cia',
  'Pereira Negócios',
  'Carvalho Ltda',
  'Souza Empreendimentos',
  'Lima & Associados',
  'Gomes Serviços',
  'Martins Comércio',
  'Ribeiro Ltda',
  'Barbosa & Filhos',
  'Fernandes Negócios',
  'Rocha Serviços',
];

export default function App() {
  const [minAmount, setMinAmount] = useState('');
  const [maxAmount, setMaxAmount] = useState('');
  const [interval, setInterval] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [notificationCount, setNotificationCount] = useState(0);
  const intervalRef = useRef<ReturnType<typeof global.setInterval> | null>(null);

  useEffect(() => {
    requestNotificationPermissions();

    return () => {
      if (intervalRef.current) {
        global.clearInterval(intervalRef.current);
      }
    };
  }, []);

  async function requestNotificationPermissions() {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    
    if (finalStatus !== 'granted') {
      Alert.alert('Permissão negada', 'Precisamos de permissão para enviar notificações!');
      return;
    }
  }

  function getRandomName() {
    return randomNames[Math.floor(Math.random() * randomNames.length)];
  }

  function getRandomAmount(min: number, max: number): number {
    return Math.random() * (max - min) + min;
  }

  function formatCurrency(value: number) {
    if (isNaN(value)) return 'R$ 0,00';
    return `R$ ${value.toFixed(2).replace('.', ',')}`;
  }

  async function scheduleNotification() {
    const randomName = getRandomName();
    const min = parseFloat(minAmount.replace(',', '.'));
    const max = parseFloat(maxAmount.replace(',', '.'));
    const randomValue = getRandomAmount(min, max);
    const formattedAmount = formatCurrency(randomValue);
    
    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Transferência recebida',
        body: `Você recebeu uma transferência de ${formattedAmount} de ${randomName}`,
        data: { 
          amount: formattedAmount,
          from: randomName,
          type: 'transfer'
        },
      },
      trigger: null,
    });

    setNotificationCount(prev => prev + 1);
  }

  function startNotifications() {
    const minValue = parseFloat(minAmount.replace(',', '.'));
    const maxValue = parseFloat(maxAmount.replace(',', '.'));
    const intervalValue = parseInt(interval);

    if (!minAmount || isNaN(minValue) || minValue <= 0) {
      Alert.alert('Erro', 'Por favor, digite um valor mínimo válido.');
      return;
    }

    if (!maxAmount || isNaN(maxValue) || maxValue <= 0) {
      Alert.alert('Erro', 'Por favor, digite um valor máximo válido.');
      return;
    }

    if (minValue >= maxValue) {
      Alert.alert('Erro', 'O valor mínimo deve ser menor que o valor máximo.');
      return;
    }

    if (!interval || isNaN(intervalValue) || intervalValue <= 0) {
      Alert.alert('Erro', 'Por favor, digite um intervalo válido maior que zero.');
      return;
    }

    setIsRunning(true);
    setNotificationCount(0);

    scheduleNotification();

    const id = global.setInterval(() => {
      scheduleNotification();
    }, intervalValue * 1000);
    
    intervalRef.current = id;
  }

  function stopNotifications() {
    if (intervalRef.current) {
      global.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setIsRunning(false);
    Alert.alert(
      'Parado',
      `Total de notificações: ${notificationCount}`
    );
  }

  function clearFields() {
    setMinAmount('');
    setMaxAmount('');
    setInterval('');
    setNotificationCount(0);
  }

  return (
    <>
      <StatusBar 
        barStyle="light-content" 
        backgroundColor="#820AD1" 
      />
      <View style={styles.headerBar}>
        <Image 
          source={require('../assets/images/logo.png')} 
          style={styles.headerLogo}
          resizeMode="contain"
        />
        <Text style={styles.headerTitle}>Gerador de Notificações</Text>
      </View>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.card}>
            <Text style={styles.label}>Intervalo de valores</Text>
            <View style={styles.rangeContainer}>
              <View style={styles.rangeInputWrapper}>
                <Text style={styles.currencySymbol}>R$</Text>
                <TextInput
                  style={styles.rangeInput}
                  placeholder="Min"
                  keyboardType="decimal-pad"
                  value={minAmount}
                  onChangeText={setMinAmount}
                  editable={!isRunning}
                  placeholderTextColor="#666"
                />
              </View>
              <Text style={styles.rangeSeparator}>—</Text>
              <View style={styles.rangeInputWrapper}>
                <Text style={styles.currencySymbol}>R$</Text>
                <TextInput
                  style={styles.rangeInput}
                  placeholder="Max"
                  keyboardType="decimal-pad"
                  value={maxAmount}
                  onChangeText={setMaxAmount}
                  editable={!isRunning}
                  placeholderTextColor="#666"
                />
              </View>
            </View>
            <Text style={styles.hint}>Ex: 11,00 até 121,99</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.label}>Intervalo de tempo</Text>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="5"
                keyboardType="number-pad"
                value={interval}
                onChangeText={setInterval}
                editable={!isRunning}
                placeholderTextColor="#666"
              />
              <Text style={styles.unitLabel}>segundos</Text>
            </View>
          </View>

          {notificationCount > 0 && (
            <View style={styles.statsCard}>
              <Text style={styles.statsLabel}>Notificações enviadas</Text>
              <Text style={styles.statsNumber}>{notificationCount}</Text>
            </View>
          )}

          <View style={styles.buttonContainer}>
            {!isRunning ? (
              <>
                <TouchableOpacity
                  style={[styles.button, styles.startButton]}
                  onPress={startNotifications}
                >
                  <Text style={styles.buttonText}>Iniciar</Text>
                </TouchableOpacity>
                
                {(minAmount || maxAmount || interval) && (
                  <TouchableOpacity
                    style={[styles.button, styles.clearButton]}
                    onPress={clearFields}
                  >
                    <Text style={styles.buttonTextSecondary}>Limpar</Text>
                  </TouchableOpacity>
                )}
              </>
            ) : (
              <TouchableOpacity
                style={[styles.button, styles.stopButton]}
                onPress={stopNotifications}
              >
                <Text style={styles.buttonText}>Parar</Text>
              </TouchableOpacity>
            )}
          </View>

          {isRunning && (
            <View style={styles.runningIndicator}>
              <View style={styles.pulseCircle} />
              <Text style={styles.runningText}>Gerando notificações</Text>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </>
  );
}const styles = StyleSheet.create({
  headerBar: {
    backgroundColor: '#820AD1',
    paddingTop: Platform.OS === 'android' ? 40 : 50,
    paddingBottom: 16,
    paddingHorizontal: 24,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerLogo: {
    width: 32,
    height: 32,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#FFFFFF',
    letterSpacing: -0.3,
  },
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollContent: {
    padding: 24,
    paddingTop: 24,
  },
  card: {
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    padding: 20,
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 12,
    letterSpacing: -0.2,
  },
  rangeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rangeInputWrapper: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 4,
    paddingHorizontal: 12,
    height: 48,
  },
  rangeInput: {
    flex: 1,
    fontSize: 16,
    color: '#1A1A1A',
    fontWeight: '500',
  },
  rangeSeparator: {
    fontSize: 18,
    color: '#666',
    marginHorizontal: 12,
    fontWeight: '300',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 4,
    paddingHorizontal: 12,
    height: 48,
  },
  currencySymbol: {
    fontSize: 16,
    fontWeight: '600',
    color: '#820AD1',
    marginRight: 6,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#1A1A1A',
    fontWeight: '500',
  },
  unitLabel: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
  },
  hint: {
    fontSize: 12,
    color: '#999',
    marginTop: 8,
  },
  statsCard: {
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    padding: 20,
    marginBottom: 16,
    alignItems: 'center',
  },
  statsLabel: {
    fontSize: 13,
    color: '#666',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  statsNumber: {
    fontSize: 36,
    fontWeight: '700',
    color: '#820AD1',
  },
  buttonContainer: {
    marginTop: 8,
    marginBottom: 20,
  },
  button: {
    borderRadius: 4,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  startButton: {
    backgroundColor: '#820AD1',
  },
  stopButton: {
    backgroundColor: '#4A4A4A',
  },
  clearButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  buttonTextSecondary: {
    color: '#666',
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  runningIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    padding: 16,
  },
  pulseCircle: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#820AD1',
    marginRight: 10,
  },
  runningText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
});
