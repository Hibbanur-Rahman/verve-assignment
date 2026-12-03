import { useState, useEffect, useCallback } from "react";
import { Alert, FlatList, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native"
import AsyncStorage from "@react-native-async-storage/async-storage";
import api from "../../config/api.config";
import { useNavigation } from "@react-navigation/native";

type User = {
    id: number | string;
    name: string;
    email: string;
} | null;

const HomeScreen = () => {
    const navigation = useNavigation();
    const [user, setUser] = useState<User>(null);
    const [listData, setListData] = useState<any[]>([]);
    const [start, setStart] = useState(0);
    const [loading, setLoading] = useState(false);
    const [hasMore, setHasMore] = useState(true);
    const handleLogout = async () => {
        try {
            await AsyncStorage.clear();
            Alert.alert('Logout successful');
            navigation.navigate('Login');
        } catch (error) {
            console.log('Error:', error);
            Alert.alert('An error occurred during logout');
        }
    }

    const getUserData = async () => {
        try {
            const userData = await AsyncStorage.getItem('user');
            if (userData) {
                setUser(JSON.parse(userData));
            }
        } catch (error) {
            console.log('Error:', error);
            Alert.alert('An error occurred while fetching user data');
        }
    }

    const fetchListData = async () => {
        if (loading || !hasMore) {
            return;
        }
        try {
            setLoading(true);
            const accessToken = await AsyncStorage.getItem('accessToken');
            if (!accessToken) {
                Alert.alert('No access token found');
                return;
            }
            const response = await api.post('/android_service', { start: start }, {
                headers: {
                    'Authorization': `Bearer ${accessToken}`,
                }
            })
            console.log('List data response:', response.data);
            if (response?.status === 200 || response?.status === 201) {
                const data = response?.data?.response || [];
                console.log('Fetched list data:', data);
                const items = Array.isArray(data) ? data : [];
                setListData(prev => (start === 0 ? items : [...prev, ...items]));  
                if (items.length === 0) setHasMore(false);  
                if (data.length === 0) {
                    setHasMore(false);
                }
                console.log('Updated listData state:', listData);
            }
        } catch (error) {
            console.log("error while fetching list data:", error);
            Alert.alert('An error occurred while fetching list data');
        } finally {
            setLoading(false);
        }
    }

    const handleMore = () => {
        if (!loading && hasMore) {
            setStart(prevStart => prevStart + 10);
        }
    };

    useEffect(() => {
        getUserData();
    }, []);

    useEffect(() => {
        fetchListData();
    }, [start]);

    useEffect(() => {
        const checkToken = async () => {
            try {
                const token = await AsyncStorage.getItem('accessToken');
                if (!token) {
                    navigation.navigate('Login');
                }
            } catch (error) {
                console.log('Error checking token:', error);
            }
        };
        checkToken();
    }, []);

    const renderItem = ({ item }: { item: any }) => (
        <View>
            {
                item?.image ? (
                    <Image source={{ uri: item?.image }} style={{ width: 100, height: 100 }} />
                ) : (
                    <View>
                        <Text>No image available</Text>
                    </View>
                )
            }

            <View>
                <Text style={{ fontWeight: 'bold' }}>name: {item?.name}</Text>
                <Text style={{ fontWeight: 'bold' }}>age: {item?.age}</Text>
                <Text style={{ fontWeight: 'bold' }}>city: {item?.city}</Text>

            </View>

        </View>
    )

    return (
        <View style={styles.container}>
            <Text>Home Screen</Text>
            <View>
                <Text>User name: {user?.name}</Text>
                <Text>User email: {user?.email}</Text>
            </View>
            <TouchableOpacity onPress={handleLogout} style={{
                backgroundColor: '#FF3B30',
                padding: 10,
                borderRadius: 5,
                marginTop: 20
            }}>
                <Text style={{ color: '#fff', fontWeight: 'bold' }}>Logout</Text>
            </TouchableOpacity>


                <FlatList
                    style={{ flex: 1 }}
                    data={listData}
                    keyExtractor={(item, index) => index.toString()}
                    renderItem={renderItem}
                    showsVerticalScrollIndicator={false}
                    onEndReachedThreshold={0.5}
                    onEndReached={() => {
                        handleMore();
                    }}
                    contentContainerStyle={{ paddingBottom: 20 }}
                />
    
                {loading && <Text>Loading...</Text>}
                {hasMore && (
                    <TouchableOpacity onPress={() => setStart(start + 10)}>
                        <Text>Load More</Text>
                    </TouchableOpacity>
                )}
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
    },
});

export default HomeScreen;