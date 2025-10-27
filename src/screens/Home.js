
import React, { useContext } from "react";
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert } from "react-native";
import { ExpensesContext } from "../context/ExpensesContext";
import ExpenseItem from "../components/ExpenseItem";

export default function Home({ navigation }) {
  const { expenses, removeExpense, getTotal } = useContext(ExpensesContext);

  function handleDelete(id) {
    Alert.alert("Confirmar", "Deseja excluir esta despesa?", [
      { text: "Cancelar", style: "cancel" },
      { text: "Excluir", style: "destructive", onPress: () => removeExpense(id) }
    ]);
  }

  function handleEdit(item) {
    navigation.navigate("Form", { mode: "edit", item });
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Controle de Despesas</Text>
      </View>

      <View style={styles.totalBox}>
        <Text style={styles.totalLabel}>Total</Text>
        <Text style={styles.totalValue}>R$ {getTotal().toFixed(2)}</Text>
      </View>

      <TouchableOpacity style={styles.addButton} onPress={() => navigation.navigate("Form", { mode: "add" })}>
        <Text style={styles.addButtonText}>+ Nova Despesa</Text>
      </TouchableOpacity>

      <FlatList
        data={expenses}
        keyExtractor={item => item.id}
        contentContainerStyle={{padding:12}}
        renderItem={({item}) => (
          <ExpenseItem
            item={item}
            onEdit={() => handleEdit(item)}
            onDelete={() => handleDelete(item.id)}
          />
        )}
        ListEmptyComponent={() => <Text style={styles.empty}>Nenhuma despesa registrada.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container:{flex:1, backgroundColor:"#fff"},
  header:{paddingTop:48, paddingBottom:12, alignItems:"center"},
  title:{fontSize:20, fontWeight:"700"},
  totalBox:{margin:12, padding:16, borderRadius:8, backgroundColor:"#f3f3f3", alignItems:"center"},
  totalLabel:{fontSize:14, color:"#333"},
  totalValue:{fontSize:20, fontWeight:"700", marginTop:4},
  addButton:{marginHorizontal:12, backgroundColor:"#0a84ff", padding:14, borderRadius:8, alignItems:"center"},
  addButtonText:{color:"#fff", fontWeight:"700"},
  empty:{textAlign:"center", marginTop:20, color:"#666"}
});
