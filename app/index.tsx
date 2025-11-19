import { styles } from '@/assets/styles/styles';
import { useNotificationGeneratorHook } from '@/hooks/useNotificationGeneratorHook';
import { Image, KeyboardAvoidingView, Platform, ScrollView, StatusBar, Text, TextInput, TouchableOpacity, View } from 'react-native';

function RunningIndicator({ count }: { count: number }) {
  return (
    <View style={styles.runningIndicator}>
      <View style={styles.pulseCircle} />
      <Text style={styles.runningText}>Gerando notificações</Text>
    </View>
  );
}

export default function App() {
  const { config, setConfig, isRunning, count, start, stop } = useNotificationGeneratorHook();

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
            <Text style={styles.label}>Valor mínimo</Text>
            <View style={styles.inputContainer}>
              <Text style={styles.currencySymbol}>R$</Text>
              <TextInput
                style={styles.input}
                placeholder="Min"
                keyboardType="decimal-pad"
                value={config.min}
                onChangeText={(text) => setConfig({...config, min: text})}
                editable={!isRunning}
                placeholderTextColor="#666"
              />
            </View>
          </View>

          <View style={styles.card}>
            <Text style={styles.label}>Valor máximo</Text>
            <View style={styles.inputContainer}>
              <Text style={styles.currencySymbol}>R$</Text>
              <TextInput
                style={styles.input}
                placeholder="Max"
                keyboardType="decimal-pad"
                value={config.max}
                onChangeText={(text) => setConfig({...config, max: text})}
                editable={!isRunning}
                placeholderTextColor="#666"
              />
            </View>
          </View>

          <View style={styles.card}>
            <Text style={styles.label}>Intervalo de tempo</Text>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="5"
                keyboardType="number-pad"
                value={config.interval}
                onChangeText={(text) => setConfig({...config, interval: text})}
                editable={!isRunning}
                placeholderTextColor="#666"
              />
              <Text style={styles.unitLabel}>segundos</Text>
            </View>
          </View>

          {count > 0 && (
            <View style={styles.statsCard}>
              <Text style={styles.statsLabel}>Notificações enviadas</Text>
              <Text style={styles.statsNumber}>{count}</Text>
            </View>
          )}

          <View style={styles.buttonContainer}>
            {!isRunning ? (
              <TouchableOpacity
                style={[styles.button, styles.startButton]}
                onPress={start}
              >
                <Text style={styles.buttonText}>Iniciar</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={[styles.button, styles.stopButton]}
                onPress={stop}
              >
                <Text style={styles.buttonText}>Parar</Text>
              </TouchableOpacity>
            )}
          </View>

          {isRunning && <RunningIndicator count={count} />}
        </ScrollView>
      </KeyboardAvoidingView>
    </>
  );
}