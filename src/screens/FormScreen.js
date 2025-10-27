
import React, { useState, useContext, useEffect } from "react";
import { View, Text, TextInput, StyleSheet, TouchableOpacity, Alert } from "react-native";
import { ExpensesContext } from "../context/ExpensesContext";
import DateTimePicker from "@react-native-community/datetimepicker";

export default function FormScreen({ route, navigation }) {
  const { mode, item } = route.params || {};
  const { addExpense, updateExpense } = useContext(ExpensesContext);

  const [title, setTitle] = useState("");
  const [value, setValue] = useState("");
  const [date, setDate] = useState(new Date());
  const [category, setCategory] = useState("");
  const [showPicker, setShowPicker] = useState(false);

  useEffect(() => {
    if (mode === "edit" && item) {
      setTitle(item.title || "");
      setValue(String(item.value || ""));
      setCategory(item.category || "");
      setDate(item.date ? new Date(item.date) : new Date());
    }
  }, [mode, item]);

  function validate() {
    if (!title.trim()) { Alert.alert("Validação", "Informe um título."); return false; }
    const num = Number(value);
    if (isNaN(num) || num <= 0) { Alert.alert("Validação", "Informe um valor positivo."); return false; }
    return true;
  }

  function onSave() {
    if (!validate()) return;
    const payload = { title: title.trim(), value: Number(Number(value).toFixed(2)), date: date.toISOString(), category };
    if (mode === "edit" && item) {
      updateExpense(item.id, payload);
    } else {
      addExpense(payload);
    }
    navigation.goBack();
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={{fontSize:16}}>← Voltar</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.pageTitle}>{mode === "edit" ? "Editar Despesa" : "Nova Despesa"}</Text>

      <View style={styles.form}>
        <TextInput placeholder="Título" value={title} onChangeText={setTitle} style={styles.input} />
        <TextInput placeholder="Valor (ex: 50.00)" value={value} onChangeText={setValue} keyboardType="numeric" style={styles.input} />
        <TouchableOpacity style={styles.input} onPress={() => setShowPicker(true)}>
          <Text>{date.toLocaleDateString()}</Text>
        </TouchableOpacity>
        {showPicker && (
          <DateTimePicker value={date} mode="date" display="default" onChange={(e, d) => { setShowPicker(false); if (d) setDate(d); }} />
        )}
        <TextInput placeholder="Categoria (opcional)" value={category} onChangeText={setCategory} style={styles.input} />

        <TouchableOpacity style={styles.saveBtn} onPress={onSave}>
          <Text style={{color:"#fff", fontWeight:"700"}}>Salvar</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container:{flex:1, backgroundColor:"#fff"},
  header:{paddingTop:48, paddingLeft:12},
  pageTitle:{textAlign:"center", fontSize:20, fontWeight:"700", marginTop:12},
  form:{padding:16, marginTop:12},
  input:{padding:14, borderWidth:1, borderColor:"#eee", borderRadius:8, marginBottom:12},
  saveBtn:{backgroundColor:"#0a84ff", padding:14, borderRadius:8, alignItems:"center", marginTop:8}
});
