
import React, { createContext, useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Alert } from "react-native";

export const ExpensesContext = createContext();

const STORAGE_KEY = "@expenses_list_v1";

export function ExpensesProvider({ children }) {
  const [expenses, setExpenses] = useState([]);

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    // persist whenever expenses change
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(expenses)).catch(console.error);
  }, [expenses]);

  async function load() {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) setExpenses(JSON.parse(raw));
    } catch (e) {
      console.error(e);
      Alert.alert("Erro", "Não foi possível carregar despesas.");
    }
  }

  function addExpense(exp) {
    const id = Date.now().toString();
    setExpenses(prev => [{ ...exp, id }, ...prev]);
  }

  function updateExpense(id, data) {
    setExpenses(prev => prev.map(e => e.id === id ? { ...e, ...data } : e));
  }

  function removeExpense(id) {
    setExpenses(prev => prev.filter(e => e.id !== id));
  }

  function getTotal() {
    return expenses.reduce((s, e) => s + Number(e.value || 0), 0);
  }

  return (
    <ExpensesContext.Provider value={{
      expenses,
      addExpense,
      updateExpense,
      removeExpense,
      getTotal
    }}>
      {children}
    </ExpensesContext.Provider>
  );
}
