
import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";

export default function ExpenseItem({ item, onEdit, onDelete }) {
  return (
    <View style={styles.card}>
      <View>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.category}>{item.category || ""}</Text>
      </View>
      <View style={{alignItems:"flex-end"}}>
        <Text style={styles.value}>R$ {Number(item.value).toFixed(2)}</Text>
        <Text style={styles.date}>{new Date(item.date).toLocaleDateString()}</Text>
        <View style={{flexDirection:"row", marginTop:8}}>
          <TouchableOpacity onPress={onEdit} style={styles.action}>
            <Text style={{color:"#0a84ff"}}>Editar</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={onDelete} style={styles.action}>
            <Text style={{color:"#ff3b30"}}>Excluir</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card:{backgroundColor:"#fafafa", padding:14, borderRadius:8, marginBottom:12, flexDirection:"row", justifyContent:"space-between"},
  title:{fontWeight:"700"},
  category:{color:"#666", marginTop:4},
  value:{color:"#c40000", fontWeight:"700"},
  date:{fontSize:12, color:"#666"},
  action:{marginLeft:12}
});
