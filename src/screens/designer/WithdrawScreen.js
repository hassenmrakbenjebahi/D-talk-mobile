import React from 'react';
import WithdrawScreen from '../shared/WithdrawScreen';

const WithdrawScreenWrapper = ({ navigation, route }) => {
  return <WithdrawScreen navigation={navigation} route={route} userType="designer" />;
};

export default WithdrawScreenWrapper; 