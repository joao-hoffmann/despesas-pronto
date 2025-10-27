import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  Alert,
  StyleSheet,
  Modal,
} from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import AsyncStorage from "@react-native-async-storage/async-storage";

// 🔹 API Local com JSON Server (rode: npx json-server --watch db.json --port 3000)
const API_URL = "http://localhost:3000/expenses";
const STORAGE_KEY = "@expenses_data";

// 🔹 Serviço de API com fallback para AsyncStorage
const apiService = {
  // Buscar despesas
  async getExpenses() {
    try {
      // Tenta buscar da API primeiro
      const response = await fetch(API_URL);
      if (response.ok) {
        const data = await response.json();
        // Sincroniza com AsyncStorage
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        return data;
      }
      throw new Error("API não disponível");
    } catch (error) {
      // Fallback para AsyncStorage
      console.log("Usando AsyncStorage como fallback");
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    }
  },

  // Adicionar despesa
  async addExpense(expense) {
    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(expense),
      });

      if (response.ok) {
        const newExpense = await response.json();
        // Atualiza AsyncStorage
        const current = await this.getExpenses();
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify([...current, newExpense]));
        return newExpense;
      }
      throw new Error("Falha ao adicionar via API");
    } catch (error) {
      // Fallback para AsyncStorage
      console.log("Adicionando via AsyncStorage");
      const current = await this.getExpenses();
      const newExpense = { ...expense, id: Date.now().toString() };
      const updated = [...current, newExpense];
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return newExpense;
    }
  },

  // Atualizar despesa
  async updateExpense(id, updatedExpense) {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedExpense),
      });

      if (response.ok) {
        const result = await response.json();
        // Atualiza AsyncStorage
        const current = await this.getExpenses();
        const updated = current.map(exp => exp.id === id ? result : exp);
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        return result;
      }
      throw new Error("Falha ao atualizar via API");
    } catch (error) {
      // Fallback para AsyncStorage
      console.log("Atualizando via AsyncStorage");
      const current = await this.getExpenses();
      const updated = current.map(exp => exp.id === id ? { ...updatedExpense, id } : exp);
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updatedExpense;
    }
  },

  // Deletar despesa
  async deleteExpense(id) {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        // Atualiza AsyncStorage
        const current = await this.getExpenses();
        const updated = current.filter(exp => exp.id !== id);
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        return true;
      }
      throw new Error("Falha ao deletar via API");
    } catch (error) {
      // Fallback para AsyncStorage
      console.log("Deletando via AsyncStorage");
      const current = await this.getExpenses();
      const updated = current.filter(exp => exp.id !== id);
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return true;
    }
  }
};

const Stack = createNativeStackNavigator();

// ---------------------- TEMPLATE DE DESPESA ----------------------
function createExpenseTemplate({
  id = "",
  title = "",
  value = 0,
  date = new Date().toISOString().split("T")[0],
  category = "",
} = {}) {
  return { id, title, value, date, category };
}

// ---------------------- APP ----------------------
export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen
          name="Home"
          component={HomeScreen}
          options={{ title: "Controle de Despesas" }}
        />
        <Stack.Screen
          name="NovaDespesa"
          component={NovaDespesaScreen}
          options={{ title: "Nova Despesa" }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

// ---------------------- HOME ----------------------
function HomeScreen({ navigation }) {
  const [expenses, setExpenses] = useState([]);
  const [editing, setEditing] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editValue, setEditValue] = useState("");
  const [editCategory, setEditCategory] = useState("");
  const [editDate, setEditDate] = useState("");

  useEffect(() => {
    fetchExpenses();
  }, []);

  async function fetchExpenses() {
    try {
      const data = await apiService.getExpenses();
      setExpenses(data.reverse());
    } catch (err) {
      console.error(err);
      Alert.alert("Erro", "Não foi possível carregar as despesas.");
    }
  }

  function startEdit(item) {
    setEditing(item);
    setEditTitle(item.title);
    setEditValue(String(item.value));
    setEditCategory(item.category || "");
    setEditDate(item.date);
    setModalVisible(true);
  }

  async function saveEdit() {
    if (!editTitle.trim() || !editValue) {
      Alert.alert("Validação", "Informe título e valor.");
      return;
    }

    const parsed = Number(String(editValue).replace(",", "."));
    if (isNaN(parsed) || parsed <= 0) {
      Alert.alert("Validação", "Informe um valor válido.");
      return;
    }

    const updatedExpense = createExpenseTemplate({
      id: editing.id,
      title: editTitle.trim(),
      value: parsed,
      category: editCategory,
      date: editDate,
    });

    try {
      const returned = await apiService.updateExpense(editing.id, updatedExpense);
      setExpenses((prev) =>
        prev.map((e) => (e.id === returned.id ? returned : e))
      );
      setModalVisible(false);
      Alert.alert("Sucesso", "Despesa atualizada!");
    } catch (err) {
      console.error(err);
      Alert.alert("Erro", "Não foi possível editar a despesa.");
    }
  }

  async function deleteExpense(id) {
    Alert.alert(
      "Confirmar Exclusão", 
      "Tem certeza que deseja excluir esta despesa?",
      [
        { 
          text: "Cancelar", 
          style: "cancel" 
        },
        {
          text: "Excluir",
          style: "destructive",
          onPress: async () => {
            try {
              await apiService.deleteExpense(id);
              setExpenses((prev) => prev.filter((e) => e.id !== id));
              Alert.alert("Sucesso", "Despesa excluída com sucesso!");
            } catch (err) {
              console.error(err);
              Alert.alert("Erro", "Não foi possível excluir a despesa.");
            }
          },
        },
      ]
    );
  }

  const total = expenses.reduce((sum, e) => sum + Number(e.value || 0), 0);

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Controle de Despesas</Text>

      <View style={styles.totalBox}>
        <Text style={styles.totalLabel}>Total</Text>
        <Text style={styles.totalValue}>R$ {total.toFixed(2)}</Text>
      </View>

      <TouchableOpacity
        style={styles.newBtn}
        onPress={() =>
          navigation.navigate("NovaDespesa", {
            onAddExpense: (newExpense) =>
              setExpenses((prev) => [newExpense, ...prev]),
          })
        }
      >
        <Text style={styles.saveText}> Nova Despesa</Text>
      </TouchableOpacity>

      <FlatList
        data={expenses}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.item}>
            <View style={{ flex: 1 }}>
              <Text style={styles.itemTitle}>{item.title}</Text>
              <Text style={styles.itemCategory}>
                {item.category || "Sem categoria"}
              </Text>
              <Text style={styles.itemDate}>{item.date}</Text>
            </View>
            <View style={{ alignItems: "flex-end" }}>
              <Text style={styles.itemValue}>
                R$ {Number(item.value).toFixed(2)}
              </Text>
              <View style={{ flexDirection: "row", marginTop: 8, gap: 15 }}>
                <TouchableOpacity onPress={() => startEdit(item)}>
                  <Text style={styles.edit}>Editar</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => deleteExpense(item.id)}>
                  <Text style={styles.delete}>Excluir</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}
      />

      {/* Modal de edição */}
      <Modal visible={modalVisible} animationType="slide" transparent={true}>
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={{ fontWeight: "700", marginBottom: 10, fontSize: 18 }}>
              Editar Despesa
            </Text>
            <TextInput
              style={styles.input}
              placeholder="Descrição"
              value={editTitle}
              onChangeText={setEditTitle}
            />
            <TextInput
              style={styles.input}
              placeholder="Valor"
              keyboardType="numeric"
              value={editValue}
              onChangeText={setEditValue}
            />
            <TextInput
              style={styles.input}
              placeholder="Data (AAAA-MM-DD)"
              value={editDate}
              onChangeText={setEditDate}
            />
            <TextInput
              style={styles.input}
              placeholder="Categoria"
              value={editCategory}
              onChangeText={setEditCategory}
            />

            <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 10 }}>
              <TouchableOpacity 
                style={[styles.saveBtn, { flex: 1, marginRight: 5 }]} 
                onPress={saveEdit}
              >
                <Text style={styles.saveText}>Salvar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.cancelBtn, { flex: 1, marginLeft: 5 }]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.cancelText}>Cancelar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

// ---------------------- NOVA DESPESA ----------------------
function NovaDespesaScreen({ navigation, route }) {
  const [title, setTitle] = useState("");
  const [value, setValue] = useState("");
  const [date, setDate] = useState("");
  const [category, setCategory] = useState("");

  async function saveExpense() {
    if (!title.trim() || !value) {
      Alert.alert("Validação", "Informe título e valor.");
      return;
    }

    const parsed = Number(String(value).replace(",", "."));
    if (isNaN(parsed) || parsed <= 0) {
      Alert.alert("Validação", "Informe um valor válido.");
      return;
    }

    const newExpense = createExpenseTemplate({
      title: title.trim(),
      value: parsed,
      date: date || new Date().toISOString().split("T")[0],
      category: category || "",
    });

    try {
      const returned = await apiService.addExpense(newExpense);

      // Atualiza lista da Home imediatamente
      if (route.params?.onAddExpense) route.params.onAddExpense(returned);

      navigation.goBack();
    } catch (err) {
      console.error(err);
      Alert.alert("Erro", "Não foi possível salvar a despesa.");
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.header}> Nova Despesa</Text>
      <TextInput
        style={styles.input}
        placeholder="Descrição"
        value={title}
        onChangeText={setTitle}
      />
      <TextInput
        style={styles.input}
        placeholder="Valor"
        keyboardType="numeric"
        value={value}
        onChangeText={setValue}
      />
      <TextInput
        style={styles.input}
        placeholder="Data (AAAA-MM-DD)"
        value={date}
        onChangeText={setDate}
      />
      <TextInput
        style={styles.input}
        placeholder="Categoria (opcional)"
        value={category}
        onChangeText={setCategory}
      />

      <TouchableOpacity style={styles.saveBtn} onPress={saveExpense}>
        <Text style={styles.saveText}>Adicionar Despesa</Text>
      </TouchableOpacity>
    </View>
  );
}

// ---------------------- ESTILOS ----------------------
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", padding: 16 },
  header: { fontSize: 22, fontWeight: "700", textAlign: "center", marginBottom: 12 },
  totalBox: { backgroundColor: "#f2f2f2", borderRadius: 10, padding: 12, alignItems: "center", marginBottom: 16 },
  totalLabel: { fontSize: 14, color: "#666" },
  totalValue: { fontSize: 20, fontWeight: "700" },
  newBtn: { backgroundColor: "#0a84ff", padding: 14, borderRadius: 8, alignItems: "center", marginBottom: 16 },
  saveBtn: { backgroundColor: "#0a84ff", padding: 14, borderRadius: 8, alignItems: "center", marginTop: 10 },
  saveText: { color: "#fff", fontWeight: "700" },
  cancelBtn: { padding: 14, borderRadius: 8, alignItems: "center", borderWidth: 1, borderColor: "#ccc", marginTop: 10 },
  cancelText: { color: "#333", fontWeight: "600" },
  input: { borderWidth: 1, borderColor: "#ddd", borderRadius: 8, padding: 10, marginBottom: 10 },
  item: { 
    backgroundColor: "#fafafa", 
    padding: 12, 
    borderRadius: 8, 
    marginBottom: 10, 
    flexDirection: "row", 
    justifyContent: "space-between",
    alignItems: "center"
  },
  itemTitle: { fontWeight: "700", fontSize: 16 },
  itemCategory: { color: "#555", fontSize: 14 },
  itemDate: { fontSize: 12, color: "#999" },
  itemValue: { color: "#c40000", fontWeight: "700", fontSize: 16 },
  edit: { color: "#007aff", fontWeight: "600" },
  delete: { color: "#ff3b30", fontWeight: "600" },
  modalContainer: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "rgba(0,0,0,0.5)" },
  modalContent: { width: "90%", backgroundColor: "#fff", borderRadius: 8, padding: 16 },
});